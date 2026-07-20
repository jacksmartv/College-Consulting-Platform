use crate::models::common::CanBump;
use crate::models::common::{LastUpdated, SchemaId};
use rocket_okapi::okapi::schemars;
use rocket_okapi::JsonSchema;
use serde::{Deserialize, Serialize};

/// Describes a test that users can use to prepare for an exam.
#[derive(Default, Serialize, Deserialize, JsonSchema, Debug)]
#[serde(default, rename_all = "camelCase")]
pub struct PracticeTest {
    #[serde(rename = "children")]
    pub children: Vec<SchemaId>,

    #[serde(rename = "fullPath")]
    pub full_path: String,

    #[serde(rename = "gridID")]
    pub grid_fs_ref: Option<SchemaId>,

    #[serde(rename = "_id", skip_serializing_if = "Option::is_none")]
    pub id: Option<SchemaId>,

    #[serde(rename = "isFolder")]
    pub is_folder: bool,

    #[serde(rename = "lastUpdated")]
    pub last_updated: LastUpdated,

    pub name: String,
}

impl CanBump for PracticeTest {
    fn bump_all(&mut self) {
        self.last_updated.bump();
    }
}
