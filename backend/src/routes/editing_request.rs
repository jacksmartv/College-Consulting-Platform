use crate::config::db;
use crate::models::editing_request::EditingRequests;
use crate::utils::parse::{parse_string_to_object_id, to_document};
use crate::utils::response::{
    bad_request, created_response, not_found_response, ok_response,
    ApiErrorResponse, ApiSuccessResponse,
};
use mongodb::bson::doc;
use rocket::serde::json::Json;
use rocket::State;
use rocket_okapi::openapi;

#[openapi(tag = "editingRequests")]
#[get("/api/v1/editingRequests")]
pub async fn get_all(
    connection: &State<db::MongoDb>,
) -> ApiSuccessResponse<Vec<EditingRequests>> {
    let data = db::get_all(&connection.editing_requests).await;
    ok_response(data)
}

#[openapi(tag = "editingRequests")]
#[post(
    "/api/v1/editingRequests",
    data = "<data>",
    format = "application/json"
)]
pub async fn create(
    data: Json<EditingRequests>,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    connection
        .editing_requests
        .insert_one(data.0, None)
        .await
        .expect("Failed to insert editing request");

    Ok(created_response(String::from("Editing request created")))
}

#[openapi(tag = "editingRequests")]
#[put(
    "/api/v1/editingRequests/<id>",
    data = "<data>",
    format = "application/json"
)]
pub async fn update(
    id: String,
    data: Json<EditingRequests>,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    let new_data = data.0;

    if let Ok(object_id) = parse_string_to_object_id(&id) {
        // convert to bson
        let new_doc = to_document(&new_data);

        connection
            .editing_requests
            .update_one(doc! {"_id": object_id}, doc! {"$set": new_doc}, None)
            .await
            .expect("Failed to update Editing request");
        return Ok(ok_response(String::from("Editing request updated")));
    }
    Err(bad_request(
        "Editing request with this id not found".to_owned(),
    ))
}

#[openapi(tag = "editingRequests")]
#[get("/api/v1/editingRequests/<id>")]
pub async fn get_one(
    connection: &State<db::MongoDb>,
    id: String,
) -> Result<ApiSuccessResponse<EditingRequests>, ApiErrorResponse> {
    // parse a string to mongodb object Id
    if let Ok(object_id) = parse_string_to_object_id(&id) {
        let data_result = connection
            .editing_requests
            .find_one(doc! {"_id": object_id}, None)
            .await
            .expect("Failed to find editing request");

        if let Some(data) = data_result {
            return Ok(ok_response(data));
        }
    }

    Err(not_found_response("Editing request not found".to_owned()))
}
