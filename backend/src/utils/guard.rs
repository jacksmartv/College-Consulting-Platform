use crate::config::db;
use crate::models::user::User;
use crate::utils::jwt;
use crate::utils::parse::parse_string_to_object_id;
use mongodb::bson::doc;
use rocket::http::Status;
use rocket::request::{FromRequest, Outcome, Request};
use rocket_okapi::gen::OpenApiGenerator;
use rocket_okapi::request::{OpenApiFromRequest, RequestHeaderInput};

#[derive(Debug)]
pub struct Any(pub User);

#[rocket::async_trait]
impl<'r> FromRequest<'r> for Any {
    type Error = String;

    async fn from_request(
        request: &'r Request<'_>,
    ) -> Outcome<Self, Self::Error> {
        let user = get_user_from_token(request).await;
        if let Some(user) = user {
            Outcome::Success(Any(user))
        } else {
            Outcome::Failure((Status::Unauthorized, "Unauthorized".to_owned()))
        }
    }
}

impl<'a> OpenApiFromRequest<'a> for Any {
    fn from_request_input(
        gen: &mut OpenApiGenerator,
        _name: String,
        _required: bool,
    ) -> rocket_okapi::Result<RequestHeaderInput> {
        let _schema = gen.json_schema::<User>();
        Ok(RequestHeaderInput::None)
    }
}

#[derive(Debug)]
pub struct Admin(User);

#[rocket::async_trait]
impl<'r> FromRequest<'r> for Admin {
    type Error = String;

    async fn from_request(
        request: &'r Request<'_>,
    ) -> Outcome<Self, Self::Error> {
        let user = get_user_from_token(request).await;
        if let Some(user) = user {
            if user.is_admin {
                Outcome::Success(Admin(user))
            } else {
                Outcome::Failure((
                    Status::Unauthorized,
                    "Unauthorized".to_owned(),
                ))
            }
        } else {
            Outcome::Failure((Status::Unauthorized, "Unauthorized".to_owned()))
        }
    }
}

impl<'a> OpenApiFromRequest<'a> for Admin {
    fn from_request_input(
        gen: &mut OpenApiGenerator,
        _name: String,
        _required: bool,
    ) -> rocket_okapi::Result<RequestHeaderInput> {
        let _schema = gen.json_schema::<User>();
        Ok(RequestHeaderInput::None)
    }
}

async fn get_user_from_token(request: &Request<'_>) -> Option<User> {
    if let Some(token) = request.headers().get_one("Authorization") {
        if let Ok(id) = jwt::decode_token(token) {
            let connection = db::get_connection();
            let user = connection
                .await
                .users
                .find_one(
                    doc! {"_id": parse_string_to_object_id(&id).unwrap()},
                    None,
                )
                .await
                .expect("Failed to get user");

            return Some(user.unwrap());
        }
    }
    None
}
