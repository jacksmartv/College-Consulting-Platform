use crate::models::common::CanBump;
use crate::models::common::{bump_list, LastUpdated, SchemaId, Supplement};
use rocket_okapi::okapi::schemars;
use rocket_okapi::JsonSchema;
use serde::{Deserialize, Serialize};

/// Generic fields that are common to all programs which students can enroll in.
#[derive(Default, Serialize, Deserialize, JsonSchema)]
#[serde(default, rename_all = "camelCase")]
pub struct Program {
    #[serde(rename = "_id", skip_serializing_if = "Option::is_none")]
    id: Option<SchemaId>,
    name: String,
    subjects: Vec<String>,
    grade_req: Vec<String>,
    link: String,
    description: String,
    last_updated: LastUpdated,
}

impl CanBump for Program {
    fn bump_all(&mut self) {
        self.last_updated.bump();
    }
}

/// A type of program where students can compete for a prize or ranking.
#[derive(Default, Serialize, Deserialize, JsonSchema)]
#[serde(default, rename_all = "camelCase")]
pub struct Competition {
    #[serde(flatten)]
    program: Program,
    deadline: String,
}

impl CanBump for Competition {
    fn bump_all(&mut self) {
        self.program.bump_all();
    }
}

/// A type of program for students to spend the summer doing for academic or personal development.
#[derive(Default, Serialize, Deserialize, JsonSchema)]
#[serde(default, rename_all = "camelCase")]
pub struct SummerProgram {
    #[serde(flatten)]
    program: Program,
    location: String,
    email: String,
    phone: String,
    early_date: String,
    regular_date: String,
    grade_req_notes: String,
    subject_notes: String,
    admissions_difficulty: String,
    application_details: String,
    rec_letter_details: String,
    num_recs_required: i32,
    program_dates: String,
    supplements: Vec<Supplement>,
    student_comments: Vec<StudentComment>,
}

impl CanBump for SummerProgram {
    fn bump_all(&mut self) {
        self.program.bump_all();
        bump_list(&mut self.supplements);
        bump_list(&mut self.student_comments);
    }
}

/// A student's thoughts on a program and if they would recommend it to others.
#[derive(Default, Serialize, Deserialize, JsonSchema)]
#[serde(default, rename_all = "camelCase")]
pub struct StudentComment {
    comment: String,
    recommended: bool,
    last_updated: LastUpdated,
}

impl CanBump for StudentComment {
    fn bump_all(&mut self) {
        self.last_updated.bump();
    }
}
