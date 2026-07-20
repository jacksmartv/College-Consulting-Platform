use rocket::response::Responder;
use rocket_okapi::gen::OpenApiGenerator;
use rocket_okapi::okapi::openapi3::Responses;
use rocket_okapi::okapi::schemars;
use rocket_okapi::okapi::schemars::JsonSchema;
use rocket_okapi::response::OpenApiResponderInner;
use rocket_okapi::util::ensure_status_code_exists;
use rocket_okapi::OpenApiError;
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize, Responder, JsonSchema)]
pub struct ErrorResponse {
    pub message: String,
}

/// Represents errors that could occur when trying to process domain information.
#[derive(Serialize, Deserialize, JsonSchema, Debug, Responder)]
pub enum DomainError {
    #[response(status = 400, content_type = "application/json")]
    InvalidId(ErrorResponse),

    #[response(status = 404, content_type = "application/json")]
    IdNotFound(ErrorResponse),

    #[response(status = 400, content_type = "application/json")]
    VimeoError(ErrorResponse),

    #[response(status = 403, content_type = "application/json")]
    Unauthorized(ErrorResponse),

    #[response(status = 400, content_type = "application/json")]
    BadRequest(ErrorResponse),
}

// impl<'r,'a: 'r> OpenApiResponder<'r, 'a> for DomainError {
//     fn responses(_: &mut OpenApiGenerator) -> Result<Responses, OpenApiError> {
//         let mut responses = Responses::default();
//         ensure_status_code_exists(&mut responses, 400);
//         ensure_status_code_exists(&mut responses, 404);
//         Ok(responses)
//     }
// }

// implement OpenApiResponderInner for DomainError

impl OpenApiResponderInner for DomainError {
    fn responses(_generator: &mut OpenApiGenerator) -> Result<Responses, OpenApiError> {
        let mut responses = Responses::default();
        ensure_status_code_exists(&mut responses, 400);
        ensure_status_code_exists(&mut responses, 404);
        Ok(responses)
    }
}

impl From<ureq::Error> for DomainError {
    fn from(error: ureq::Error) -> Self {
        DomainError::VimeoError(ErrorResponse {
            message: error.to_string(),
        })
    }
}

impl From<std::io::Error> for DomainError {
    fn from(error: std::io::Error) -> Self {
        DomainError::VimeoError(ErrorResponse {
            message: error.to_string(),
        })
    }
}
