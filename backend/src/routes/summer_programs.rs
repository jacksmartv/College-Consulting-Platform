use crate::config::db;
use crate::models::common::CanBump;
use crate::models::programs::SummerProgram;
use crate::utils::parse::{parse_string_to_object_id, to_document};
use crate::utils::response::{
    bad_request, created_response, not_found_response, ok_response,
    ApiErrorResponse, ApiSuccessResponse,
};
use mongodb::bson::doc;
use rocket::serde::json::Json;
use rocket::State;
use rocket_okapi::openapi;

#[openapi(tag = "SummerProgram")]
#[get("/api/v1/summerPrograms")]
pub async fn get_all(
    connection: &State<db::MongoDb>,
) -> ApiSuccessResponse<Vec<SummerProgram>> {
    let data = db::get_all(&connection.summer_programs).await;

    ok_response(data)
}

#[openapi(tag = "SummerProgram")]
#[get("/api/v1/summerPrograms/<id>")]
pub async fn get_one(
    connection: &State<db::MongoDb>,
    id: String,
) -> Result<ApiSuccessResponse<SummerProgram>, ApiErrorResponse> {
    // parse a string to mongodb object Id
    if let Ok(object_id) = parse_string_to_object_id(&id) {
        let data_result = connection
            .summer_programs
            .find_one(doc! {"_id": object_id}, None)
            .await
            .expect("Failed to find summer_programs");

        if let Some(data) = data_result {
            return Ok(ok_response(data));
        }
    }

    Err(not_found_response(
        "summer_programs with this id not found".to_owned(),
    ))
}

/// Deletes the summer program with the given id and removes it from any users.
/// May fail if the id is poorly formed.
#[openapi(tag = "SummerProgram")]
#[delete("/api/v1/summerPrograms/<id>")]
pub async fn delete(
    id: String,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    if let Some(..) = db::find_by_id(&id, &connection.summer_programs).await {
        if let Ok(..) = connection
            .summer_programs
            .delete_one(
                doc! {"_id": parse_string_to_object_id(&id).unwrap()},
                None,
            )
            .await
        {
            db::remove_from_users(
                connection,
                "SummerPrograms",
                &parse_string_to_object_id(&id).unwrap(),
            )
            .await;
            return Ok(ok_response("program deleted".to_owned()));
        }
    }
    Err(not_found_response(
        "summer program with this id not found".to_owned(),
    ))
}

#[openapi(tag = "SummerProgram")]
#[post("/api/v1/summerPrograms", data = "<data>", format = "application/json")]
pub async fn create(
    data: Json<SummerProgram>,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    let mut new_data = data.0;
    new_data.bump_all();

    connection
        .summer_programs
        .insert_one(new_data, None)
        .await
        .expect("Failed to insert summer programs");

    Ok(created_response(String::from("summer programs created")))
}

#[openapi(tag = "SummerProgram")]
#[put(
    "/api/v1/summerPrograms/<id>",
    data = "<data>",
    format = "application/json"
)]
pub async fn update(
    id: String,
    data: Json<SummerProgram>,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    let mut new_data = data.0;
    new_data.bump_all();

    if let Ok(object_id) = parse_string_to_object_id(&id) {
        // convert to bson
        let new_doc = to_document(&new_data);

        connection
            .summer_programs
            .update_one(doc! {"_id": object_id}, doc! {"$set": new_doc}, None)
            .await
            .expect("Failed to update SummerProgram");

        return Ok(ok_response(String::from("SummerProgram updated")));
    }

    Err(bad_request(
        "SummerProgram with this id not found".to_owned(),
    ))
}

/// Generic route for removing an item with the given id from all users.
/// May fail if the item id is poorly formed.
#[openapi(tag = "SummerProgram")]
#[put("/api/v1/summerPrograms/remove-users/<id>")]
pub async fn remove_from_users(
    id: String,
    conn: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    let to_remove_id = parse_string_to_object_id(&id)
        .map_err(|_| bad_request("Invalid Id".to_owned()))?;

    db::remove_from_users(conn, "summerPrograms", &to_remove_id).await;

    Ok(ok_response("Updated".to_owned()))
}

#[openapi(tag = "SummerProgram")]
#[post(
    "/api/v1/summerPrograms/add-users/<id>",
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

        db::add_to_users(conn, user_ids.unwrap(), "summerPrograms", &to_add_id)
            .await;
        db::remove_from_users(conn, "summerPrograms", &to_add_id).await;

        return Ok(created_response("Users added".to_owned()));
    }
    Err(bad_request("Wrong id was used".to_owned()))
}
