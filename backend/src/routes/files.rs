use crate::{
    config::db,
    models::file::UploadedFileDesc,
    utils::{
        file::File,
        response::{ok_response, ApiErrorResponse, ApiSuccessResponse},
        time::get_current_time,
    },
};
use bson::doc;
use chrono::prelude::*;
use futures::StreamExt;
use infer::Infer;
use mongodb_gridfs::{
    options::{GridFSBucketOptions, GridFSFindOptions},
    GridFSBucket,
};
use rocket::{
    form::Form, http::ContentType, response::Responder, Request, Response,
    State,
};
use rocket_okapi::{
    okapi::{openapi3::Responses, schemars::Map},
    openapi,
    response::OpenApiResponderInner,
    OpenApiError,
};
use std::str::FromStr;

#[openapi(tag = "files")]
#[get("/api/v1/files")]
pub async fn get_all(
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<Vec<UploadedFileDesc>>, ApiErrorResponse> {
    let files = db::get_all(&connection.files).await;
    Ok(ok_response(files))
}

#[openapi(tag = "files")]
#[get("/api/v1/files/download/<id>")]
pub async fn download_file(
    connection: &State<db::MongoDb>,
    id: String,
) -> FileBuffer {
    let bucket = GridFSBucket::new(
        connection.db.clone(),
        Some(GridFSBucketOptions::default()),
    );

    let file_id = mongodb::bson::oid::ObjectId::from_str(&id).unwrap();

    let mut find_file_cursor = bucket
        .find(doc! {"_id": file_id}, GridFSFindOptions::default())
        .await
        .unwrap();

    let mut file_name = String::new();

    while let Some(doc) = find_file_cursor.next().await {
        let doc = doc.unwrap();
        file_name = doc.get_str("filename").unwrap().to_string();
    }

    let cursor = bucket
        .open_download_stream(file_id)
        .await
        .map_err(|err| {
            println!("{:?}", err);
        })
        .unwrap();

    let data = cursor.concat().await;

    let file_type = determine_file_type(&data).unwrap();
    let start_bytes = file_type.find("/").unwrap_or(0); //index where "pattern" starts or beginning of line if "pattern" not found
    let end_bytes = file_type.len();
    //file_type.find("?").unwrap_or(file_type.len()); //index where "<" is found or end of line
    let result = &file_type[start_bytes+1..end_bytes]; //slicing line, returns patterndf1老虎23
    let find_ext = file_name.find(&(".".to_owned()+result)).unwrap_or(0);

    if find_ext == 0 {
        file_name = file_name+"."+&result;
    } 
    
    FileBuffer {
        data,
        file_name,
        content_type: ContentType::from_str(&file_type).unwrap(),
    }
}

pub struct FileBuffer {
    data: Vec<u8>,
    file_name: String,
    content_type: ContentType,
}

impl<'r> Responder<'r, 'r> for FileBuffer {
    fn respond_to(
        self,
        request: &Request,
    ) -> rocket::response::Result<'static> {
        let mut response: Response = self.data.respond_to(request)?;
        response.set_header(self.content_type);
        response.set_raw_header(
            "Content-Disposition",
            format!("attachment; filename=\"{}\"", self.file_name),
        );
        rocket::response::Result::Ok(response)
    }
}

impl OpenApiResponderInner for FileBuffer {
    fn responses(
        _gen: &mut rocket_okapi::gen::OpenApiGenerator,
    ) -> std::result::Result<Responses, OpenApiError> {
        use rocket_okapi::okapi::openapi3::{
            RefOr, Response as OpenApiReponse,
        };

        let mut responses = Map::new();

        responses.insert(
            "200".to_string(),
            RefOr::Object(OpenApiReponse {
                description: "File found".to_string(),
                ..Default::default()
            }),
        );

        responses.insert(
            "404".to_string(),
            RefOr::Object(OpenApiReponse {
                description: "File not found".to_string(),
                ..Default::default()
            }),
        );

        std::result::Result::Ok(Responses {
            responses,
            ..Default::default()
        })
    }
}

fn determine_file_type(buffer: &[u8]) -> Option<String> {
    let infer = Infer::new();
    let file_type = infer.get(buffer);

    file_type.map(|file_type| file_type.mime_type().to_owned())
}

#[derive(FromForm)]
pub struct UploadRequest<'r> {
    file: File<'r>,
    description: String,
    name: String,
}

#[post("/api/v1/files/upload", data = "<req>")]
pub async fn upload_file(
    connection: &State<db::MongoDb>,
    req: Form<UploadRequest<'_>>,
) -> Option<String> {
    let mut bucket = GridFSBucket::new(
        connection.db.clone(),
        Some(GridFSBucketOptions::default()),
    );

    let id = bucket
        .upload_from_stream(&req.name, req.file.data.as_slice(), None)
        .await
        .unwrap();

    let file_data = UploadedFileDesc {
        name: req.name.clone(),
        grid_fs_ref: crate::models::common::SchemaId(id),
        description: req.description.clone(),
        last_updated: crate::models::common::LastUpdated(Some(
            Utc::now().timestamp_millis().to_string(),
        )),
        id: Some(crate::models::common::SchemaId(
            mongodb::bson::oid::ObjectId::new(),
        )),
    };

    match connection.files.insert_one(file_data, None).await {
        Ok(_) => Some("Upload done".to_string()),
        Err(_) => Some("Upload Failed".to_string()),
    }
}

#[derive(FromForm)]
pub struct UpdateForm {
    pub name: String,
    pub description: String,
}

#[put("/api/v1/files/<id>", data = "<req>")]
pub async fn update_file(
    id: String,
    req: Form<UpdateForm>,
    connection: &State<db::MongoDb>,
) -> Option<String> {
    let mut bucket = GridFSBucket::new(
        connection.db.clone(),
        Some(GridFSBucketOptions::default()),
    );

    let old_file_id = mongodb::bson::oid::ObjectId::from_str(&id).unwrap();

    let find_file_cursor = bucket
        .find(doc! {"_id": old_file_id}, GridFSFindOptions::default())
        .await;

    if let Err(find_file) = find_file_cursor {
        return Some(format!("File not found: {:?}", find_file));
    }

    let cursor = bucket
        .open_download_stream(old_file_id)
        .await
        .map_err(|err: mongodb_gridfs::GridFSError| {
            println!("{:?}", err);
        })
        .unwrap();

    let data = cursor.concat().await;

    let new_file_id = bucket
        .upload_from_stream(&req.name, data.as_slice(), None)
        .await
        .unwrap();

    bucket.delete(old_file_id).await.unwrap();

    let filter = doc! {"gridID": old_file_id};

    let updated_file = connection
        .files
        .update_one(
            filter,
            doc! {"$set": {
                "name": req.name.clone(),
                "description": req.description.clone(),
                "gridID": new_file_id,
                "lastUpdated": get_current_time()
            }},
            None,
        )
        .await;

    match updated_file {
        Ok(_) => Some("File updated".to_string()),
        Err(_) => Some("File update failed".to_string()),
    }
}

#[openapi(tag = "files")]
#[delete("/api/v1/files/<id>")]
pub async fn delete_file(
    connection: &State<db::MongoDb>,
    id: String,
) -> Option<String> {
    let bucket = GridFSBucket::new(
        connection.db.clone(),
        Some(GridFSBucketOptions::default()),
    );

    let file_id = mongodb::bson::oid::ObjectId::from_str(&id).unwrap();

    let delete_result = bucket.delete(file_id).await;

    let filter = doc! {"gridID": file_id};

    connection
        .files
        .delete_one(filter, None)
        .await
        .map_err(|e| format!("{e}"))
        .unwrap();

    match delete_result {
        Ok(_) => Some("File deleted".to_string()),
        Err(_) => Some("File not found".to_string()),
    }
}
