use crate::config::db;
use crate::dto::login_data::LoginData;
use crate::models;
use crate::models::common::CanBump;
use crate::models::user::User;
use crate::utils::guard;
use crate::utils::jwt;
use crate::utils::login_response;
use crate::utils::parse::{parse_string_to_object_id, to_document};
use crate::utils::response::{
    bad_request, created_response, not_found_response, ok_response,
    un_authorized, ApiErrorResponse, ApiSuccessResponse,
};
use mongodb::bson::doc;
use rocket::serde::json::Json;
use rocket::State;
use rocket_okapi::openapi;
use serde::{Deserialize, Serialize};

#[openapi(tag = "users")]
#[get("/api/v1/users")]
pub async fn get_all(
    connection: &State<db::MongoDb>,
) -> ApiSuccessResponse<Vec<User>> {
    let data = db::get_all(&connection.users).await;

    ok_response(data)
}

#[openapi(tag = "users")]
#[get("/api/v1/users/<id>")]
pub async fn get_one(
    connection: &State<db::MongoDb>,
    id: String,
) -> Result<ApiSuccessResponse<User>, ApiErrorResponse> {
    // parse a string to mongodb object Id
    if let Ok(object_id) = id.parse::<mongodb::bson::oid::ObjectId>() {
        let user = connection
            .users
            .find_one(doc! {"_id": object_id}, None)
            .await
            .expect("Failed to find user");

        if let Some(user_data) = user {
            return Ok(ok_response(user_data));
        }
    }

    Err(not_found_response("User with this id not found".to_owned()))
}

#[openapi(tag = "users")]
#[get("/api/v1/users/me")]
pub async fn get_logged_in(_any: guard::Any) -> ApiSuccessResponse<User> {
    ok_response(_any.0)
}

#[openapi(tag = "users")]
#[post("/api/v1/users", data = "<user>", format = "application/json")]
pub async fn create(
    user: Json<User>,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    let mut user_data = user.0;
    user_data.bump_all();

    if user_data.name.len() < 3 {
        return Err(bad_request(
            "Name must be at least 3 characters long".to_owned(),
        ));
    }

    // TODO: Validate email
    if user_data.email.len() < 3 {
        return Err(bad_request("Must be a valid email".to_owned()));
    }

    if user_data.password.len() < 6 {
        return Err(bad_request(
            "Password must be at least 6 characters long".to_owned(),
        ));
    }

    if let Some(..) = find_user_by_email(connection, &user_data.email).await {
        return Err(bad_request(
            "User with this email already exists".to_owned(),
        ));
    }

    user_data.password = bcrypt::hash(user_data.password, bcrypt::DEFAULT_COST)
        .expect("Failed to hash password");

    connection
        .users
        .insert_one(user_data, None)
        .await
        .expect("Failed to insert user");

    Ok(created_response(String::from("User created")))
}

async fn find_user_by_email(
    connection: &db::MongoDb,
    user_email: &str,
) -> Option<User> {
    connection
        .users
        .find_one(doc! {"email": user_email}, None)
        .await
        .expect("Failed to get user")
}

#[derive(Deserialize, Serialize)]
struct LoginSuccess {
    token: String,
}

#[openapi(tag = "users")]
#[post("/api/v1/users/login", data = "<user>", format = "application/json")]
pub async fn login(
    user: Json<LoginData>,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<login_response::LoginResponse>, ApiErrorResponse>
{
    let user_data = user.0;

    let user = find_user_by_email(connection, &user_data.email).await;

    if let Some(user) = user {
        let is_admin = user.is_admin;
        let mut updated_user: User = user;

        //TODO: refactor this into re-usable function
        let time_now = chrono::Utc::now();
        let time_stamp = format!("{}", time_now.timestamp() * 1000);
        updated_user.last_login = models::common::LastLogin(Some(time_stamp));

        if bcrypt::verify(user_data.password, &updated_user.password).unwrap() {
            let token = jwt::encoded_token(&updated_user);

            let user_doc = to_document(&updated_user);

            let object_id = parse_string_to_object_id(
                &updated_user.id.unwrap().to_string(),
            )
            .unwrap();

            connection
                .users
                .update_one(
                    doc! {"_id": object_id },
                    doc! {"$set": user_doc},
                    None,
                )
                .await
                .expect("Failed to update user");

            return Ok(ok_response(login_response::LoginResponse {
                token,
                is_admin,
            }));
        }
    }
    Err(un_authorized("Invalid email or password".to_owned()))
}

#[openapi(tag = "users")]
#[put("/api/v1/users/<id>", data = "<user>", format = "application/json")]
pub async fn update(
    id: String,
    user: Json<User>,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    let mut user_data = user.0;
    user_data.bump_all();

    if let Ok(object_id) = parse_string_to_object_id(&id) {
        // find if user exists
        if let Some(user) = find_by_id(&id, connection).await {
            if user_data.name.len() < 3 {
                return Err(bad_request(
                    "Name must be at least 3 characters long".to_owned(),
                ));
            }

            if user_data.email.len() < 3 {
                return Err(bad_request("Must be a valid email".to_owned()));
            }

            if (!user_data.password.is_empty())
                && (user_data.password.len() < 6)
            {
                return Err(bad_request(
                    "Password must be at least 6 characters long".to_owned(),
                ));
            }

            user_data.password = if !user_data.password.is_empty() {
                bcrypt::hash(user_data.password, bcrypt::DEFAULT_COST).unwrap()
            } else {
                user.password
            };

            user_data.last_login = user.last_login;

            // convert to bson
            let new_user = to_document(&user_data);

            connection
                .users
                .update_one(
                    doc! {"_id": object_id},
                    doc! {"$set": new_user},
                    None,
                )
                .await
                .expect("Failed to update user");

            return Ok(ok_response(String::from("User updated")));
        }
    }

    Err(bad_request("User with this id not found".to_owned()))
}

async fn find_by_id(id: &str, connection: &db::MongoDb) -> Option<User> {
    if let Ok(id) = parse_string_to_object_id(id) {
        return connection
            .users
            .find_one(doc! {"_id": id}, None)
            .await
            .expect("Failed to find user");
    }
    None
}

#[openapi(tag = "users")]
#[delete("/api/v1/users/<id>")]
pub async fn delete(
    id: String,
    connection: &State<db::MongoDb>,
) -> Result<ApiSuccessResponse<String>, ApiErrorResponse> {
    if let Some(..) = find_by_id(&id, connection).await {
        if let Ok(..) = connection
			.users
			.delete_one(
				doc! {"_id": id.parse::<mongodb::bson::oid::ObjectId>().unwrap()},
				None,
			)
			.await
		{
			return Ok(ok_response("User deleted".to_owned()));
		}
    }
    Err(not_found_response("User with this id not found".to_owned()))
}
