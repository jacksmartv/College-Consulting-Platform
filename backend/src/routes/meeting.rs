use crate::config::db;
use crate::models::meeting::Meeting;
use crate::utils::guard;
use crate::utils::parse::{parse_string_to_object_id, to_document};
use crate::utils::response::{
    bad_request, created_response, ok_response, ApiErrorResponse,
    ApiSuccessResponse,
};
use mongodb::bson::doc;
use rocket::serde::json::Json;
use rocket::State;
use rocket_okapi::openapi;

#[openapi(tag = "meetings")]
#[get("/api/v1/meetings")]
pub async fn get_all(
    _any: guard::Any,
    connection: &State<db::MongoDb>,
) -> ApiSuccessResponse<Vec<Meeting>> {
    let data = db::get_all(&connection.meetings).await;
    ok_response(data)
}

#[openapi(tag = "meetings")]
#[put("/api/v1/meetings/<id>", data = "<data>", format = "application/json")]
pub async fn update(
    _any: guard::Any,
    id: String,
    data: Json<Meeting>,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    let new_data = data.0;

    if let Ok(object_id) = parse_string_to_object_id(&id) {
        // convert to bson
        let new_doc = to_document(&new_data);

        connection
            .meetings
            .update_one(doc! {"_id": object_id}, doc! {"$set": new_doc}, None)
            .await
            .expect("Failed to update meeting");
        return Ok(ok_response(String::from("Meeting updated")));
    }
    Err(bad_request("Meeting with this id not found".to_owned()))
}

#[openapi(tag = "meetings")]
#[post("/api/v1/meetings", data = "<data>", format = "application/json")]
pub async fn create(
    _any: guard::Any,
    data: Json<Meeting>,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    connection
        .meetings
        .insert_one(data.0, None)
        .await
        .expect("Failed to insert user");
    Ok(created_response(String::from("Meeting created")))
}
