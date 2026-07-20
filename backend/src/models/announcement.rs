use crate::models::common::CanBump;
use crate::models::common::{LastUpdated, SchemaId};
use rocket_okapi::okapi::schemars;
use rocket_okapi::JsonSchema;
use serde::{Deserialize, Serialize};

/// Describes an announcement sent to relevant users to view for a limited time.
#[derive(Default, Serialize, Deserialize, JsonSchema)]
#[serde(default, rename_all = "camelCase")]
pub struct Announcement {
    #[serde(rename = "_id", skip_serializing_if = "Option::is_none")]
    id: Option<SchemaId>,
    title: String,
    body: String,
    date_start: String,
    date_end: String,
    is_active: bool,
    last_updated: LastUpdated,
}

impl CanBump for Announcement {
    fn bump_all(&mut self) {
        self.last_updated.bump();
    }
}
