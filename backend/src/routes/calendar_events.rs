use crate::config::db;
use crate::models::calendar_event::CalendarEvent;
use crate::utils::parse::{parse_string_to_object_id, to_document};
use crate::utils::response::{
    bad_request, created_response, ok_response, ApiErrorResponse,
    ApiSuccessResponse,
};
use mongodb::bson::doc;
use rocket::serde::json::Json;
use rocket::State;
use rocket_okapi::openapi;

#[openapi(tag = "calendar_events")]
#[get("/api/v1/calendarevents")]
pub async fn get_all(
    connection: &State<db::MongoDb>,
) -> ApiSuccessResponse<Vec<CalendarEvent>> {
    let data = db::get_all(&connection.calendar_events).await;
    ok_response(data)
}

#[openapi(tag = "calendar_events")]
#[put(
    "/api/v1/calendarevents/<id>",
    data = "<data>",
    format = "application/json"
)]
pub async fn update(
    id: String,
    data: Json<CalendarEvent>,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    let new_data = data.0;

    if let Ok(object_id) = parse_string_to_object_id(&id) {
        // convert to bson
        let new_doc = to_document(&new_data);

        println!("{:?}", new_doc);

        connection
            .calendar_events
            .update_one(doc! {"_id": object_id}, doc! {"$set": new_doc}, None)
            .await
            .expect("Failed to update calendar_event");

        return Ok(ok_response(String::from("Calendar event updated")));
    }
    Err(bad_request(
        "Calendar event with this id not found".to_owned(),
    ))
}

#[openapi(tag = "calendar_events")]
#[post("/api/v1/calendarevents", data = "<data>", format = "application/json")]
pub async fn create(
    data: Json<CalendarEvent>,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    connection
        .calendar_events
        .insert_one(data.0, None)
        .await
        .expect("Failed to insert calendar event");

    Ok(created_response(String::from("Calendar created")))
}
#[openapi(tag = "calendar_events")]
#[delete("/api/v1/calendarevents/<id>", data = "<data>", format = "application/json")]
pub async fn delete(
    id: String,
    data: Json<CalendarEvent>,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    let new_data = data.0;

    if let Ok(object_id) = parse_string_to_object_id(&id) {
        // convert to bson
        let new_doc = to_document(&new_data);

        println!("{:?}", new_doc);

        connection
            .calendar_events
            .delete_one(doc! {"_id": object_id}, None)
            .await
            .expect("Failed to update calendar_events");

        return Ok(ok_response(String::from("Calendar event deleted")));
    }
    Err(bad_request(
        "Calendar event with this id not found".to_owned(),
    ))
}
