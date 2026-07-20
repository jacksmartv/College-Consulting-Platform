use crate::models::user::User;
use jsonwebtoken::errors::ErrorKind;
use jsonwebtoken::{
    decode, encode, Algorithm, DecodingKey, EncodingKey, Header, Validation,
};
use serde::{Deserialize, Serialize};

fn jwt_secret() -> String {
    std::env::var("JWT_SECRET")
        .expect("JWT_SECRET environment variable must be set")
}

#[derive(Debug, Serialize, Deserialize)]
struct Claims {
    id: String,
    exp: usize,
}

pub fn encoded_token(user: &User) -> String {
    let my_claims = Claims {
        exp: 10000000000,
        id: user.id.as_ref().unwrap().to_string(),
    };

    match encode(
        &Header::default(),
        &my_claims,
        &EncodingKey::from_secret(jwt_secret().as_bytes()),
    ) {
        Ok(t) => t,
        Err(_) => "Something went wrong!".to_owned(),
    }
}

pub fn decode_token(token: &str) -> Result<String, String> {
    let validation = Validation::new(Algorithm::HS256);

    match decode::<Claims>(
        token,
        &DecodingKey::from_secret(jwt_secret().as_bytes()),
        &validation,
    ) {
        Ok(c) => Ok(c.claims.id),
        Err(err) => match *err.kind() {
            ErrorKind::InvalidToken => Err("Token is invalid".to_owned()),
            ErrorKind::InvalidIssuer => Err("Issue is invalid".to_owned()),
            _ => Err("Invalid token".to_owned()),
        },
    }
}
