use std::error::Error;

use crate::models::vimeo::{Portfolio, Video, VideoList};
use crate::utils::response::{
    bad_request, ok_response, ApiErrorResponse, ApiSuccessResponse,
};
use reqwest::header::HeaderMap;
use reqwest::{self, StatusCode};
use rocket_okapi::okapi::schemars;
use rocket_okapi::okapi::schemars::JsonSchema;
use rocket_okapi::openapi;
use serde::{Deserialize, Serialize};

#[derive(Default, Serialize, Deserialize, JsonSchema)]
pub struct VimeoResponse {
    portfolio: Portfolio,
    videos: VideoList,
}

#[openapi(tag = "vimeo")]
#[get("/api/v1/videos/portfolio/<id>?<page>")]
pub async fn get_videos(
    id: String,
    page: Option<i32>,
) -> Result<ApiSuccessResponse<VimeoResponse>, ApiErrorResponse> {
    if id.is_empty() {
        return Err(bad_request("Portfolio id is required".to_owned()));
    }

    let url = format!("https://api.vimeo.com/me/portfolios/{}", id);

    let query = match page {
        Some(n) => format!("?page={}", n),
        None => "?page=1".to_string(),
    };

    let vid_url = format!(
        "https://api.vimeo.com/me/portfolios/{}/videos/{}&per_page=30&sort=date",
        id, query
    );

    let portfolio = make_request(&url)
        .await
        .map_err(|e| bad_request(format!("Error getting portfolio: {}", e)))?;
    let videos = make_request(&vid_url)
        .await
        .map_err(|e| bad_request(format!("Error getting videos: {}", e)))?;
    Ok(ok_response(VimeoResponse { portfolio, videos }))
}

#[openapi(tag = "vimeo")]
#[get("/api/v1/videos/<id>")]
pub async fn get_one_video(
    id: String,
) -> Result<ApiSuccessResponse<Video>, ApiErrorResponse> {
    if id.is_empty() {
        return Err(bad_request("id is required".to_owned()));
    }

    let url = format!("https://api.vimeo.com/videos/{id}");

    let video = make_request(&url).await.unwrap();

    Ok(ok_response(video))
}

async fn make_request<T: serde::de::DeserializeOwned>(
    url: &str,
) -> Result<T, Box<dyn Error + Send + Sync>> {
    let mut headers = HeaderMap::new();

    let vimeo_token = std::env::var("VIMEO_ACCESS_TOKEN")
        .expect("VIMEO_ACCESS_TOKEN environment variable must be set");

    headers.insert(
        "Authorization",
        format!("Bearer {vimeo_token}").parse().unwrap(),
    );

    let client = reqwest::Client::new();
    let response = client.get(url).headers(headers).send().await?;

    match response.status() {
        StatusCode::OK => {
            let value: T = response.json().await?;
            Ok(value)
        }
        status => Err(Box::new(std::io::Error::new(
            std::io::ErrorKind::Other,
            format!("Status: {}", status),
        ))),
    }
}
