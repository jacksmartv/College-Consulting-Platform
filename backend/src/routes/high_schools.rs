use crate::config::db;
use crate::models::common::CanBump;
use crate::models::high_school::HighSchool;
use crate::utils::parse::{parse_string_to_object_id, to_document};
use crate::utils::response::{
    bad_request, created_response, not_found_response, ok_response,
    ApiErrorResponse, ApiSuccessResponse,
};
use mongodb::bson::doc;
use rocket::serde::json::Json;
use rocket::State;
use rocket_okapi::openapi;

#[openapi(tag = "high_schools")]
#[get("/api/v1/high_schools")]
pub async fn get_all(
    connection: &State<db::MongoDb>,
) -> ApiSuccessResponse<Vec<HighSchool>> {
    let data = db::get_all(&connection.high_schools).await;
    ok_response(data)
}

#[openapi(tag = "high_schools")]
#[get("/api/v1/high_schools/<id>")]
pub async fn get_one(
    connection: &State<db::MongoDb>,
    id: String,
) -> Result<ApiSuccessResponse<HighSchool>, ApiErrorResponse> {
    // parse a string to mongodb object Id
    if let Ok(object_id) = parse_string_to_object_id(&id) {
        let faq = connection
            .high_schools
            .find_one(doc! {"_id": object_id}, None)
            .await
            .expect("Failed to find user");

        if let Some(faq) = faq {
            return Ok(ok_response(faq));
        }
    }

    Err(not_found_response(
        "Highschool with this id not found".to_owned(),
    ))
}

#[openapi(tag = "high_schools")]
#[delete("/api/v1/high_schools/<id>")]
pub async fn delete(
    id: String,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    if let Some(..) = find_by_id(&id, connection).await {
        if let Ok(..) = connection
			.high_schools
			.delete_one(
				doc! {"_id": id.parse::<mongodb::bson::oid::ObjectId>().unwrap()},
				None,
			)
			.await
		{
			return Ok(ok_response("HighSchool deleted ".to_owned()));
		}
    }
    Err(not_found_response(
        "HighSchool with this id not found".to_owned(),
    ))
}

async fn find_by_id(id: &str, connection: &db::MongoDb) -> Option<HighSchool> {
    if let Ok(id) = parse_string_to_object_id(id) {
        return connection
            .high_schools
            .find_one(doc! {"_id": id}, None)
            .await
            .expect("Failed to find user");
    }
    None
}

#[openapi(tag = "high_schools")]
#[put(
    "/api/v1/high_schools/<id>",
    data = "<hs>",
    format = "application/json"
)]
pub async fn update(
    id: String,
    hs: Json<HighSchool>,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    let mut hs_data = hs.0;
    hs_data.bump_all();

    if let Ok(object_id) = parse_string_to_object_id(&id) {
        // find if user exists

        // convert to bson
        let new_data = to_document(&hs_data);

        connection
            .high_schools
            .update_one(doc! {"_id": object_id}, doc! {"$set": new_data}, None)
            .await
            .expect("Failed to update user");

        return Ok(ok_response(String::from("faq updated")));
    }

    Err(bad_request("faq with this id not found".to_owned()))
}

#[openapi(tag = "high_schools")]
#[post("/api/v1/high_schools", data = "<hs>", format = "application/json")]
pub async fn create(
    hs: Json<HighSchool>,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    let mut hs_data = hs.0;
    hs_data.bump_all();

    connection
        .high_schools
        .insert_one(hs_data, None)
        .await
        .expect("Failed to insert user");

    Ok(created_response(String::from("faq created")))
}
