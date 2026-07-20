use crate::config::db;
use crate::models::college::College;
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

#[openapi(tag = "colleges")]
#[get("/api/v1/colleges")]
pub async fn get_all(
    connection: &State<db::MongoDb>,
) -> ApiSuccessResponse<Vec<College>> {
    let data = db::get_all(&connection.colleges).await;
    ok_response(data)
}

#[openapi(tag = "colleges")]
#[get("/api/v1/colleges/<id>")]
pub async fn get_one(
    connection: &State<db::MongoDb>,
    id: String,
) -> Result<ApiSuccessResponse<College>, ApiErrorResponse> {
    // parse a string to mongodb object Id
    if let Ok(object_id) = parse_string_to_object_id(&id) {
        let data_result = connection
            .colleges
            .find_one(doc! {"_id": object_id}, None)
            .await
            .expect("Failed to find colleges");

        if let Some(data) = data_result {
            return Ok(ok_response(data));
        }
    }

    Err(not_found_response(
        "College with this id not found".to_owned(),
    ))
}

/// Deletes the college with the given id and removes it from any users.
/// May fail if the id is poorly formed.
#[openapi(tag = "colleges")]
#[delete("/api/v1/colleges/<id>")]
pub async fn delete(
    id: String,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    if let Some(..) = db::find_by_id(&id, &connection.colleges).await {
        if let Ok(..) = connection
            .colleges
            .delete_one(
                doc! {"_id": parse_string_to_object_id(&id).unwrap()},
                None,
            )
            .await
        {
            db::remove_from_users(
                connection,
                "colleges",
                &id.parse::<mongodb::bson::oid::ObjectId>().unwrap(),
            )
            .await;
            return Ok(ok_response("faq deleted".to_owned()));
        }
    }
    Err(not_found_response("faq with this id not found".to_owned()))
}

#[openapi(tag = "colleges")]
#[post("/api/v1/colleges", data = "<data>", format = "application/json")]
pub async fn create(
    data: Json<College>,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    let mut college = data.0;

    college.bump_all();
    college.score_choice_last_updated.bump();
    college.self_report_last_updated.bump();

    connection
        .colleges
        .insert_one(college, None)
        .await
        .expect("Failed to insert user");

    Ok(created_response(String::from("faq created")))
}

#[openapi(tag = "colleges")]
#[put("/api/v1/colleges/<id>", data = "<data>", format = "application/json")]
pub async fn update(
    id: String,
    data: Json<College>,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    let mut new_college = data.0;

    if let Some(old_college) = db::find_by_id(&id, &connection.colleges).await {
        new_college.bump_all();
        if old_college.score_choice_last_updated
            != new_college.score_choice_last_updated
        {
            new_college.score_choice_last_updated.bump();
        }

        if old_college.self_report_last_updated
            != new_college.self_report_last_updated
        {
            new_college.self_report_last_updated.bump();
        }
        let new_data = to_document(&new_college);

        connection
            .colleges
            .update_one(
                doc! {"_id": parse_string_to_object_id(&id).unwrap()},
                doc! {"$set": new_data},
                None,
            )
            .await
            .expect("Failed to update college");
        return Ok(ok_response(String::from("college updated updated")));
    }

    Err(bad_request("college with this id not found".to_owned()))
}

#[openapi(tag = "colleges")]
#[post(
    "/api/v1/colleges/add-users/<id>",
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

        db::add_to_users(conn, user_ids.unwrap(), "colleges", &to_add_id).await;

        return Ok(created_response("Users added".to_owned()));
    }
    Err(bad_request("Wrong id was used".to_owned()))
}

/// Generic route for removing an item with the given id from all users.
/// May fail if the item id is poorly formed.
#[openapi(tag = "colleges")]
#[put("/api/v1/colleges/remove-users/<id>")]
pub async fn remove_from_users(
    id: String,
    conn: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    let to_remove_id = parse_string_to_object_id(&id)
        .map_err(|_| bad_request("Invalid Id".to_owned()))?;

    db::remove_from_users(conn, "colleges", &to_remove_id).await;

    Ok(ok_response("Updated".to_owned()))
}
