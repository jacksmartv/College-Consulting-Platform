use crate::config::db;
use crate::models::common::CanBump;
use crate::models::faq::Faq;
use crate::utils::parse::{parse_string_to_object_id, to_document};
use crate::utils::response::{
    bad_request, created_response, not_found_response, ok_response,
    ApiErrorResponse, ApiSuccessResponse,
};
use futures::stream::TryStreamExt;
use mongodb::bson::doc;
use rocket::serde::json::Json;
use rocket::State;
use rocket_okapi::openapi;

#[openapi(tag = "faqs")]
#[get("/api/v1/faqs")]
pub async fn get_all(
    connection: &State<db::MongoDb>,
) -> ApiSuccessResponse<Vec<Faq>> {
    let mut cursor = connection.faqs.find(None, None).await.unwrap();

    let mut data = Vec::new();

    while let Some(result) = cursor.try_next().await.unwrap() {
        data.push(result);
    }

    ok_response(data)
}

#[openapi(tag = "faqs")]
#[get("/api/v1/faqs/<id>")]
pub async fn get_one(
    connection: &State<db::MongoDb>,
    id: String,
) -> Result<ApiSuccessResponse<Faq>, ApiErrorResponse> {
    // parse a string to mongodb object Id
    if let Ok(object_id) = parse_string_to_object_id(&id) {
        let faq = connection
            .faqs
            .find_one(doc! {"_id": object_id}, None)
            .await
            .expect("Failed to find user");

        if let Some(faq) = faq {
            return Ok(ok_response(faq));
        }
    }

    Err(not_found_response("User with this id not found".to_owned()))
}

#[openapi(tag = "faqs")]
#[delete("/api/v1/faqs/<id>")]
pub async fn delete(
    id: String,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    if let Some(..) = db::find_by_id(&id, &connection.faqs).await {
        if let Ok(..) = connection
			.faqs
			.delete_one(
				doc! {"_id": id.parse::<mongodb::bson::oid::ObjectId>().unwrap()},
				None,
			)
			.await
		{
			return Ok(ok_response("faq deleted".to_owned()));
		}
    }
    Err(not_found_response("faq with this id not found".to_owned()))
}

#[openapi(tag = "faqs")]
#[put("/api/v1/faqs/<id>", data = "<faq>", format = "application/json")]
pub async fn update(
    id: String,
    faq: Json<Faq>,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    let mut faq_data = faq.0;
    faq_data.bump_all();

    if let Ok(object_id) = parse_string_to_object_id(&id) {
        if let Some(..) = db::find_by_id(&id, &connection.faqs).await {
            if let Ok(..) = connection
                .faqs
                .update_one(
                    doc! {"_id": object_id},
                    doc! {"$set": to_document(&faq_data)},
                    None,
                )
                .await
            {
                return Ok(ok_response("faq updated".to_owned()));
            }
        }
    }

    Err(bad_request("faq with this id not found".to_owned()))
}

#[openapi(tag = "faqs")]
#[post("/api/v1/faqs", data = "<faq>", format = "application/json")]
pub async fn create(
    faq: Json<Faq>,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    let mut faq_data = faq.0;
    faq_data.bump_all();

    if faq_data.question.is_empty()
        || faq_data.answer.is_empty()
        || faq_data.topic.is_empty()
    {
        return Err(bad_request("all fields are requred!".to_owned()));
    }

    connection
        .faqs
        .insert_one(faq_data, None)
        .await
        .expect("Failed to insert user");

    Ok(created_response(String::from("faq created")))
}
