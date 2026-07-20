use crate::utils::file::File;
use crate::utils::parse::parse_string_to_object_id;
use crate::utils::time::get_current_time;
use crate::{
    config::db,
    models::{common::SchemaId, practice_test::PracticeTest},
    utils::{
        parse::{join_urls, parse_url, schema_id_to_object_id, to_document},
        response::{ok_response, ApiErrorResponse, ApiSuccessResponse},
    },
};
use async_recursion::async_recursion;
use bson::{doc, oid::ObjectId};
use chrono::prelude::*;
use futures::StreamExt;
use mongodb_gridfs::{options::GridFSBucketOptions, GridFSBucket};
use rocket::{form::Form, serde::json::Json, State};
use rocket_okapi::okapi::schemars;
use rocket_okapi::{openapi, JsonSchema};
use serde::{Deserialize, Serialize};

#[openapi(tag = "PracticeTest")]
#[get("/api/v1/practiceTests")]
pub async fn get_all(
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<Vec<PracticeTest>>, ApiErrorResponse> {
    let practice_tests = db::get_all(&connection.practice_tests).await;
    Ok(ok_response(practice_tests))
}

#[derive(Serialize, Deserialize, JsonSchema, FromForm)]
pub struct NewFolder {
    path: String,
    name: String,
}

#[openapi(tag = "PracticeTest")]
#[post("/api/v1/practiceTests/createFolder", data = "<req>")]
pub async fn create_folder(
    connection: &State<db::MongoDb>,
    req: Json<NewFolder>,
) -> Option<String> {
    let old_test_with_path = connection
        .practice_tests
        .find_one(doc! {"fullPath": parse_url(&req.path)}, None)
        .await
        .unwrap();

    if let Some(mut test) = old_test_with_path {
        let new_folder = PracticeTest {
            id: Some(crate::models::common::SchemaId(
                mongodb::bson::oid::ObjectId::new(),
            )),
            children: Vec::new(),
            full_path: join_urls(&parse_url(&req.path), &parse_url(&req.name)),
            grid_fs_ref: None,
            is_folder: true,
            last_updated: crate::models::common::LastUpdated(Some(
                Utc::now().timestamp_millis().to_string(),
            )),
            name: req.name.clone(),
        };

        let inserted_folder = connection
            .practice_tests
            .insert_one(new_folder, None)
            .await
            .unwrap();

        test.children.push(crate::models::common::SchemaId(
            inserted_folder.inserted_id.as_object_id().unwrap(),
        ));

        match connection
            .practice_tests
            .update_one(
                doc! {"_id": schema_id_to_object_id(&test.id.clone().unwrap())},
                doc! {"$set": to_document(&test) },
                None,
            )
            .await
        {
            Ok(_) => Some("Folder created".to_string()),
            Err(_) => None,
        }
    } else {
        let new_folder = PracticeTest {
            id: Some(crate::models::common::SchemaId(
                mongodb::bson::oid::ObjectId::new(),
            )),
            children: Vec::new(),
            full_path: join_urls(&parse_url(&req.path), &parse_url(&req.name)),
            grid_fs_ref: None,
            is_folder: true,
            last_updated: crate::models::common::LastUpdated(Some(
                Utc::now().timestamp_millis().to_string(),
            )),
            name: req.name.clone(),
        };

        match connection.practice_tests.insert_one(new_folder, None).await {
            Ok(_) => Some("Folder created".to_string()),
            Err(_) => None,
        }
    }
}

#[derive(FromForm)]
pub struct NewFileUpload<'r> {
    file: File<'r>,
    path: String,
    name: String,
}

#[post("/api/v1/practiceTests/new", data = "<req>")]
pub async fn upload_test(
    connection: &State<db::MongoDb>,
    req: Form<NewFileUpload<'_>>,
) -> Option<String> {
    let mut bucket = GridFSBucket::new(
        connection.db.clone(),
        Some(GridFSBucketOptions::default()),
    );

    let id = bucket
        .upload_from_stream(&req.name, req.file.data.as_slice(), None)
        .await
        .unwrap();

    let mut find_current_directory = connection
        .practice_tests
        .find_one(doc! {"fullPath": parse_url(&req.path)}, None)
        .await
        .unwrap()
        .unwrap();

    let new_practice_test = PracticeTest {
        id: Some(SchemaId(ObjectId::new())),
        children: Vec::new(),
        full_path: join_urls(&parse_url(&req.path), &parse_url(&req.name)),
        grid_fs_ref: Some(SchemaId(id)),
        is_folder: false,
        last_updated: crate::models::common::LastUpdated(Some(
            Utc::now().timestamp_millis().to_string(),
        )),
        name: req.name.to_string(),
    };

    let practice_test = connection
        .practice_tests
        .insert_one(new_practice_test, None)
        .await
        .unwrap();

    find_current_directory
        .children
        .push(SchemaId(practice_test.inserted_id.as_object_id().unwrap()));

    match connection
		.practice_tests
		.update_one(
			doc! {"_id": schema_id_to_object_id(&find_current_directory.id.clone().unwrap())},
			doc! {"$set": to_document(&find_current_directory) },
			None,
		)
		.await	{
			Ok(_) => Some("File uploaded".to_string()),
			Err(_) => None
		}
}

#[openapi(tag = "PracticeTest")]
#[delete("/api/v1/practiceTests/<id>")]
pub async fn delete_test(
    id: String,
    connection: &State<db::MongoDb>,
) -> Option<String> {
    if let Some(test) = db::find_by_id(&id, &connection.practice_tests).await {
        if test.children.is_empty() {
            if test.is_folder {
                connection.practice_tests.delete_one(doc! {"_id": schema_id_to_object_id(&test.id.clone().unwrap())}, None).await.unwrap();
            } else {
                connection.practice_tests.delete_one(doc! {"_id": schema_id_to_object_id(&test.id.clone().unwrap())}, None).await.unwrap();
                let bucket = GridFSBucket::new(
                    connection.db.clone(),
                    Some(GridFSBucketOptions::default()),
                );
                bucket.delete(test.grid_fs_ref.unwrap().0).await.unwrap();
            }
        } else {
            for child in test.children {
                delete_child(
                    parse_string_to_object_id(&child.0.to_string()).unwrap(),
                    connection,
                )
                .await;
            }
            connection.practice_tests.delete_one(doc! {"_id": schema_id_to_object_id(&test.id.clone().unwrap())}, None).await.unwrap();
        }

        let find_parent = connection
            .practice_tests
            .find_one(
                doc! {"children": {
                  "$elemMatch": {
                    "$eq":  test.id.clone().unwrap().0
                  }
                }},
                None,
            )
            .await
            .unwrap();

        let mut parent = find_parent.unwrap();

        if let Some(pos) = parent
            .children
            .iter()
            .position(|x| x == &test.id.clone().unwrap())
        {
            parent.children.remove(pos);
        };

        let update_result = connection.practice_tests.update_one(
		    doc! {"_id": schema_id_to_object_id(&parent.id.clone().unwrap())},
		    doc! {"$set": to_document(&parent) },
		    None,
		).await;

        return match update_result {
            Ok(_) => Some("Practice test deleted".to_string()),
            Err(_) => None,
        };
    }
    println!("Something went wrong");
    None
}

#[async_recursion]
async fn delete_child(id: ObjectId, connection: &State<db::MongoDb>) -> u64 {
    let test = db::find_by_id(&id.to_string(), &connection.practice_tests)
        .await
        .unwrap();

    if test.is_folder && !test.children.is_empty() {
        for child in test.children {
            delete_child(child.0, connection).await;
        }
    }

    let item = connection
        .practice_tests
        .delete_one(
            doc! {"_id": schema_id_to_object_id(&test.id.clone().unwrap())},
            None,
        )
        .await
        .unwrap();

    if !test.is_folder {
        let bucket = GridFSBucket::new(
            connection.db.clone(),
            Some(GridFSBucketOptions::default()),
        );

        bucket.delete(test.grid_fs_ref.unwrap().0).await.unwrap();
    }

    item.deleted_count
}

#[derive(Serialize, Deserialize, JsonSchema, FromForm)]
pub struct RenameTestRequest {
    name: String,
}

#[openapi(tag = "PracticeTest")]
#[put("/api/v1/practiceTests/<id>", data = "<req>")]
pub async fn rename_test(
    id: String,
    connection: &State<db::MongoDb>,
    req: Json<RenameTestRequest>,
) -> Option<String> {
    if let Some(mut test) =
        db::find_by_id(&id, &connection.practice_tests).await
    {
        if test.is_folder {
            test.name = req.name.clone();
            test.last_updated =
                crate::models::common::LastUpdated(Some(get_current_time()));
            return match connection.practice_tests.update_one(doc! {"_id": schema_id_to_object_id(&test.id.clone().unwrap())},  doc! {"$set": to_document(&test) }, None).await	{
				Ok(_) => Some("Practice test renamed".to_string()),
				Err(_) => Some("Practice test rename failed".to_string())
			};
        } else {
            let mut bucket = GridFSBucket::new(
                connection.db.clone(),
                Some(GridFSBucketOptions::default()),
            );

            let file = bucket
                .open_download_stream(schema_id_to_object_id(
                    &test.grid_fs_ref.clone().unwrap(),
                ))
                .await
                .unwrap();

            let data = file.concat().await;

            let id = bucket
                .upload_from_stream(&req.name, data.as_slice(), None)
                .await
                .unwrap();

            bucket
                .delete(schema_id_to_object_id(
                    &test.grid_fs_ref.clone().unwrap(),
                ))
                .await
                .unwrap();

            test.name = req.name.clone();
            test.grid_fs_ref = Some(SchemaId(id));
            test.last_updated =
                crate::models::common::LastUpdated(Some(get_current_time()));

            return match connection.practice_tests.update_one(doc! {"_id": schema_id_to_object_id(&test.id.clone().unwrap())},  doc! {"$set": to_document(&test) }, None).await	{
				Ok(_) => Some("Practice test renamed".to_string()),
				Err(_) => Some("Practice test rename failed".to_string())
			};
        }
    }
    Some("Practice test not found".to_string())
}
