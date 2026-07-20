use rocket_okapi::okapi::schemars;
use rocket_okapi::okapi::schemars::JsonSchema;
use serde::{Deserialize, Serialize};

#[derive(Default, Serialize, Deserialize, Debug, JsonSchema)]
pub struct Portfolio {
    uri: String,
    name: String,
    description: String,
    modified_time: String,
}

#[derive(Default, Debug, Serialize, Deserialize, JsonSchema)]
pub struct VideoList {
    total: Option<i32>,
    page: i32,
    paging: Paging,
    data: Vec<Video>,
}

#[derive(Default, Debug, Serialize, Deserialize, JsonSchema)]
pub struct Paging {
    next: Option<String>,
    previous: Option<String>,
    first: String,
    last: String,
}

#[derive(Default, Debug, Serialize, Deserialize, JsonSchema)]
pub struct Video {
    uri: Option<String>,
    name: String,
    description: Option<String>,
    duration: i32,
    embed: Embed,
    modified_time: String,
    pictures: Pictures,
    stats: Stats,
}

#[derive(Default, Serialize, Debug, Deserialize, JsonSchema)]
struct Embed {
    html: Option<String>,
}

#[derive(Default, Debug, Serialize, Deserialize, JsonSchema)]
struct Pictures {
    sizes: Vec<Sizes>,
}

#[derive(Default, Debug, Serialize, Deserialize, JsonSchema)]
struct Sizes {
    width: i32,
    height: i32,
    link: String,
    link_with_play_button: String,
}

#[derive(Default, Serialize, Debug, Deserialize, JsonSchema)]
struct Stats {
    plays: i32,
}
