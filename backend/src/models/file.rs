use crate::models::common::CanBump;
use crate::models::common::{LastUpdated, SchemaId};
use rocket_okapi::okapi::schemars;
use rocket_okapi::JsonSchema;
use serde::{Deserialize, Serialize};

/// Describes a single file and any additional information about it.
#[derive(Default, Serialize, Deserialize, JsonSchema)]
#[serde(default, rename_all = "camelCase")]
pub struct UploadedFileDesc {
    #[serde(rename = "_id", skip_serializing_if = "Option::is_none")]
    pub id: Option<SchemaId>,
    #[serde(rename = "gridID")]
    pub grid_fs_ref: SchemaId,
    pub name: String,
    pub description: String,
    pub last_updated: LastUpdated,
}

impl CanBump for UploadedFileDesc {
    fn bump_all(&mut self) {
        self.last_updated.bump();
    }
}
