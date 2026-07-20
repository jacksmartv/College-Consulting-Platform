use crate::config::db;
use crate::models::apps_guide::AppsGuide;
use crate::utils::parse::{parse_string_to_object_id, to_document};
use crate::utils::response::{
    bad_request, created_response, ok_response, ApiErrorResponse,
    ApiSuccessResponse,
};
use mongodb::bson::doc;
use rocket::serde::json::Json;
use rocket::State;
use rocket_okapi::openapi;

#[openapi(tag = "apps_guide")]
#[get("/api/v1/appsguide")]
pub async fn get_all(
    connection: &State<db::MongoDb>,
) -> ApiSuccessResponse<Vec<AppsGuide>> {
    let data = db::get_all(&connection.apps_guide).await;
    ok_response(data)
}

#[openapi(tag = "apps_guide")]
#[put(
    "/api/v1/appsguide/<id>",
    data = "<data>",
    format = "application/json"
)]
pub async fn update(
    id: String,
    data: Json<AppsGuide>,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    let new_data = data.0;

    if let Ok(object_id) = parse_string_to_object_id(&id) {
        // convert to bson
        let new_doc = to_document(&new_data);

        println!("{:?}", new_doc);

        connection
            .apps_guide
            .update_one(doc! {"_id": object_id}, doc! {"$set": new_doc}, None)
            .await
            .expect("Failed to update apps_guide");

        return Ok(ok_response(String::from("Apps Guide updated")));
    }
    Err(bad_request(
        "Apps Guide with this id not found".to_owned(),
    ))
}

#[openapi(tag = "apps_guide")]
#[post("/api/v1/appsguide", data = "<data>", format = "application/json")]
pub async fn create(
    data: Json<AppsGuide>,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    connection
        .apps_guide
        .insert_one(data.0, None)
        .await
        .expect("Failed to insert apps guide");

    Ok(created_response(String::from("Apps Guide created")))
}

#[openapi(tag = "apps_guide")]
#[delete("/api/v1/appsguide/<id>", data = "<data>", format = "application/json")]
pub async fn delete(
    id: String,
    data: Json<AppsGuide>,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    let new_data = data.0;

    if let Ok(object_id) = parse_string_to_object_id(&id) {
        // convert to bson
        let new_doc = to_document(&new_data);

        println!("{:?}", new_doc);

        connection
            .apps_guide
            .delete_one(doc! {"_id": object_id}, None)
            .await
            .expect("Failed to update apps_guide");

        return Ok(ok_response(String::from("Apps Guide deleted")));
    }
    Err(bad_request(
        "Apps Guide with this id not found".to_owned(),
    ))
}
