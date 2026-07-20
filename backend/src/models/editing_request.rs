use rocket_okapi::okapi::schemars;
use rocket_okapi::JsonSchema;

use serde::{Deserialize, Serialize};

use super::common::SchemaId;

#[derive(Default, Serialize, Deserialize, JsonSchema)]
#[serde(default, rename_all = "camelCase")]
pub struct EditingRequests {
    #[serde(rename = "_id", skip_serializing_if = "Option::is_none")]
    id: Option<SchemaId>,
    summer_programs_essay_editing_link: String,
    college_essay_editing_link: String,
    college_app_check_embed_link: String,
    seminars_and_workshops_link: String,
    seminars_and_workshops_academic: String,
    seminars_and_workshops_gold_plat: String,
    college_info_doc_link: String,
    summer_program_info_doc_link: String,
}
