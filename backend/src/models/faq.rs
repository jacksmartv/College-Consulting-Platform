use crate::models::common::CanBump;
use crate::models::common::LastUpdated;
use rocket_okapi::okapi::schemars;
use rocket_okapi::JsonSchema;
use serde::{Deserialize, Serialize};

use super::common::SchemaId;

#[derive(Default, Serialize, Deserialize, Debug, JsonSchema)]
#[serde(default, rename_all = "camelCase")]
pub struct Faq {
    #[serde(rename = "_id", skip_serializing_if = "Option::is_none")]
    id: Option<SchemaId>,
    pub question: String,
    pub answer: String,
    pub topic: String,
    last_updated: LastUpdated,
}

impl CanBump for Faq {
    fn bump_all(&mut self) {
        self.last_updated.bump();
    }
}
