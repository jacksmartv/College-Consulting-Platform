use rocket::http::{ContentType, Status};
use rocket::request::Request;
use rocket::response::{self, Responder, Response};
use rocket::serde::json::Json;
use rocket_okapi::gen::OpenApiGenerator;
use rocket_okapi::okapi::openapi3::Responses;
use rocket_okapi::okapi::schemars;
use rocket_okapi::okapi::schemars::JsonSchema;
use rocket_okapi::response::OpenApiResponderInner;
use rocket_okapi::util::add_schema_response;
use rocket_okapi::OpenApiError;
use serde::{Deserialize, Serialize};

pub type ApiSuccessResponse<T> = ApiResponse<SuccessResponse<T>>;
pub type ApiErrorResponse = ApiResponse<ErrorResponse>;

#[derive(Debug)]
pub struct ApiResponse<T> {
    pub data: Json<T>,
    pub status: Status,
}

impl<'r, T: serde::Serialize> Responder<'r, 'r> for ApiResponse<T> {
    fn respond_to(self, req: &Request) -> response::Result<'r> {
        Response::build_from(self.data.respond_to(req).unwrap())
            .status(self.status)
            .header(ContentType::JSON)
            .ok()
    }
}

impl<T: rocket_okapi::JsonSchema + serde::Serialize> OpenApiResponderInner
    for ApiResponse<T>
{
    fn responses(
        _gen: &mut OpenApiGenerator,
    ) -> Result<Responses, OpenApiError> {
        let mut responses = Responses::default();

        let schema = _gen.json_schema::<ErrorResponse>();

        let schema_2 = _gen.json_schema::<SuccessResponse<T>>();

        add_schema_response(
            &mut responses,
            400,
            "application/json",
            schema.clone(),
        )?;
        add_schema_response(
            &mut responses,
            404,
            "application/json",
            schema.clone(),
        )?;
        add_schema_response(&mut responses, 500, "application/json", schema)?;

        add_schema_response(
            &mut responses,
            200,
            "application/json",
            schema_2.clone(),
        )?;
        add_schema_response(&mut responses, 201, "application/json", schema_2)?;

        Ok(responses)
    }
}

impl<T> ApiResponse<T> {
    pub fn new(data: T, status: Status) -> Self {
        ApiResponse {
            data: Json(data),
            status,
        }
    }
}

#[derive(Debug, Serialize, Deserialize, JsonSchema)]
pub struct SuccessResponse<T: serde::Serialize> {
    pub data: Option<T>,
}

impl<T: serde::Serialize> SuccessResponse<T> {
    pub fn new(data: Option<T>) -> Self {
        SuccessResponse { data }
    }
}

#[derive(Debug, Serialize, Deserialize, JsonSchema)]
pub struct ErrorResponse {
    pub message: String,
}

impl ErrorResponse {
    pub fn new(message: impl Into<String>) -> Self {
        ErrorResponse {
            message: message.into(),
        }
    }
}

pub fn ok_response<T: Serialize>(data: T) -> ApiResponse<SuccessResponse<T>> {
    ApiResponse::new(SuccessResponse::new(Some(data)), Status::Ok)
}

pub fn not_found_response(message: String) -> ApiErrorResponse {
    ApiResponse::new(ErrorResponse::new(message), Status::NotFound)
}

pub fn un_authorized(message: String) -> ApiErrorResponse {
    ApiResponse::new(ErrorResponse::new(message), Status::Unauthorized)
}

pub fn bad_request(message: impl Into<String>) -> ApiErrorResponse {
    ApiResponse::new(ErrorResponse::new(message), Status::BadRequest)
}

pub fn created_response<T: Serialize>(
    data: T,
) -> ApiResponse<SuccessResponse<T>> {
    ApiResponse::new(SuccessResponse::new(Some(data)), Status::Created)
}
