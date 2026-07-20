use crate::config::db;
use crate::models::announcement::Announcement;
use crate::models::common::CanBump;
use crate::utils::parse::{parse_string_to_object_id, to_document};
use crate::utils::response::{
    bad_request, created_response, not_found_response, ok_response,
    ApiErrorResponse, ApiSuccessResponse,
};
use mongodb::bson::doc;
use rocket::serde::json::Json;
use rocket::State;
use rocket_okapi::openapi;

#[openapi(tag = "announcements")]
#[get("/api/v1/announcements")]
pub async fn get_all(
    connection: &State<db::MongoDb>,
) -> ApiSuccessResponse<Vec<Announcement>> {
    let data = db::get_all(&connection.announcements).await;

    ok_response(data)
}

#[openapi(tag = "announcements")]
#[get("/api/v1/announcements/<id>")]
pub async fn get_one(
    connection: &State<db::MongoDb>,
    id: String,
) -> Result<ApiSuccessResponse<Announcement>, ApiErrorResponse> {
    if let Ok(object_id) = parse_string_to_object_id(&id) {
        let data_result = connection
            .announcements
            .find_one(doc! {"_id": object_id}, None)
            .await
            .expect("Failed to find announcement");

        if let Some(data) = data_result {
            return Ok(ok_response(data));
        }
    }
    Err(not_found_response("User with this id not found".to_owned()))
}

#[openapi(tag = "announcements")]
#[delete("/api/v1/announcements/<id>")]
pub async fn delete(
    id: String,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    if let Some(..) = db::find_by_id(&id, &connection.announcements).await {
        if let Ok(..) = connection
			.announcements
			.delete_one(
				doc! {"_id": id.parse::<mongodb::bson::oid::ObjectId>().unwrap()},
				None,
			)
			.await
		{
			return Ok(ok_response("announcement deleted".to_owned()));
		}
    }
    Err(not_found_response(
        "Announcement with this id not found".to_owned(),
    ))
}

#[openapi(tag = "announcements")]
#[post("/api/v1/announcements", data = "<data>", format = "application/json")]
pub async fn create(
    data: Json<Announcement>,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    let mut new_data = data.0;
    new_data.bump_all();

    connection
        .announcements
        .insert_one(new_data, None)
        .await
        .expect("Failed to insert Announcement");

    Ok(created_response(String::from("faq created")))
}

#[openapi(tag = "announcements")]
#[put(
    "/api/v1/announcements/<id>",
    data = "<data>",
    format = "application/json"
)]
pub async fn update(
    id: String,
    data: Json<Announcement>,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    let mut new_data = data.0;
    new_data.bump_all();

    if let Ok(object_id) = parse_string_to_object_id(&id) {
        // find if user exists

        // convert to bson
        let new_doc = to_document(&new_data);

        connection
            .announcements
            .update_one(doc! {"_id": object_id}, doc! {"$set": new_doc}, None)
            .await
            .expect("Failed to update Announcement");

        return Ok(ok_response(String::from("Announcement updated")));
    }
    Err(bad_request(
        "Announcement with this id not found".to_owned(),
    ))
}

#[openapi(tag = "announcements")]
#[post(
    "/api/v1/announcements/add-users/<id>",
    format = "application/json",
    data = "<raw_user_ids>"
)]
pub async fn add_to_users(
    id: String,
    raw_user_ids: Json<Vec<String>>,
    conn: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    if let Ok(to_add_id) = parse_string_to_object_id(&id) {
        // TODO: Add better validation to parse the returned objects
        let user_ids = raw_user_ids
            .0
            .into_iter()
            .map(|id| parse_string_to_object_id(&id))
            .collect::<Result<_, _>>();

        db::add_to_users(conn, user_ids.unwrap(), "announcements", &to_add_id)
            .await;
        db::remove_from_users(conn, "announcements", &to_add_id).await;

        return Ok(created_response("Users added".to_owned()));
    }
    Err(bad_request("Wrong id was used".to_owned()))
}

/// Generic route for removing an item with the given id from all users.
/// May fail if the item id is poorly formed.
#[openapi(tag = "announcements")]
#[put("/api/v1/announcements/remove-users/<id>")]
pub async fn remove_from_users(
    id: String,
    conn: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    let to_remove_id = parse_string_to_object_id(&id)
        .map_err(|_| bad_request("Invalid Id".to_owned()))?;

    db::remove_from_users(conn, "announcements", &to_remove_id).await;

    Ok(ok_response("Updated".to_owned()))
}
