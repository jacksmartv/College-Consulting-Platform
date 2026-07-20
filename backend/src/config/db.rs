use crate::models::calendar_event::CalendarEvent;
use crate::models::apps_guide::AppsGuide;
use crate::models::announcement::Announcement;
use crate::models::college::College;
use crate::models::editing_request::EditingRequests;
use crate::models::faq::Faq;
use crate::models::file::UploadedFileDesc;
use crate::models::high_school::HighSchool;
use crate::models::meeting::Meeting;
use crate::models::practice_test::PracticeTest;
use crate::models::programs::{Competition, SummerProgram};
use crate::models::user::User;
use crate::utils::parse::parse_string_to_object_id;
use futures::stream::TryStreamExt;
use mongodb::bson::{doc, document::Document, oid::ObjectId};
use mongodb::{options::ClientOptions, Client, Collection, Database};

pub struct MongoDb {
    pub db: Database,
    pub users: Collection<User>,
    pub faqs: Collection<Faq>,
    pub high_schools: Collection<HighSchool>,
    pub colleges: Collection<College>,
    pub announcements: Collection<Announcement>,
    pub competitions: Collection<Competition>,
    pub summer_programs: Collection<SummerProgram>,
    pub practice_tests: Collection<PracticeTest>,
    pub files: Collection<UploadedFileDesc>,
    pub editing_requests: Collection<EditingRequests>,
    pub meetings: Collection<Meeting>,
    pub calendar_events: Collection<CalendarEvent>,
    pub apps_guide: Collection<AppsGuide>,
}

pub async fn get_connection() -> MongoDb {
    let connection_string = std::env::var("MONGO_URI")
        .expect("MONGO_URI environment variable must be set");

    let options = match ClientOptions::parse(&connection_string).await {
        Ok(options) => options,
        Err(options) => panic!("{}", options),
    };

    let client = match Client::with_options(options) {
        Ok(client) => client,
        Err(e) => panic!("Failed to initialize client: {}", e),
    };

    let db_name =
        std::env::var("MONGO_DB_NAME").unwrap_or_else(|_| "app_data".to_owned());
    let db = client.database(&db_name);

    MongoDb {
        users: db.collection("Users"),
        announcements: db.collection("Announcements"),
        high_schools: db.collection("Highschools"),
        files: db.collection("Files"),
        colleges: db.collection("Colleges"),
        summer_programs: db.collection("SummerPrograms"),
        competitions: db.collection("Competitions"),
        practice_tests: db.collection("PracticeTests"),
        faqs: db.collection("Faqs"),
        editing_requests: db.collection("EditingRequests"),
        meetings: db.collection("Meetings"),
        calendar_events: db.collection("Calendars"),
        apps_guide: db.collection("AppsGuide"),
        db,
    }
}

pub async fn get_all<
    T: serde::de::DeserializeOwned + Unpin + Sync + std::marker::Send,
>(
    coll: &Collection<T>,
) -> Vec<T> {
    let mut cursor = coll
        .find(None, None)
        .await
        .expect("Failed to fetch from collection");

    let mut data = Vec::new();

    while let Some(result) =
        cursor.try_next().await.expect("Failed to read cursor")
    {
        data.push(result);
    }

    data
}

pub async fn find_by_id<
    T: serde::de::DeserializeOwned + Unpin + Sync + std::marker::Send,
>(
    id: &str,
    coll: &Collection<T>,
) -> Option<T> {
    if let Ok(id) = parse_string_to_object_id(id) {
        return coll
            .find_one(doc! {"_id": id}, None)
            .await
            .expect("Failed to find collection");
    }
    None
}

/// Removes the id from the user subcollection given by coll_name.
/// Does nothing if the coll_name or id do not exist in the users.
pub async fn remove_from_users(conn: &MongoDb, coll_name: &str, id: &ObjectId) {
    let update = doc! {
        "$pull": {
            coll_name: id
        }
    };
    // Fix error handling for poor formatted ids
    conn.users
        .update_many(Document::new(), update, None)
        .await
        .unwrap_or_else(|_| {
            panic!(
                "failed to remove id {} from user collection {}",
                id, coll_name
            )
        });
}

/// Add an id to all the users given by user_ids in the user collection coll_name.
/// Does nothing if the item has already been added to the user or the user id doesn't exist.
pub async fn add_to_users(
    conn: &MongoDb,
    user_ids: Vec<ObjectId>,
    coll_name: &str,
    id: &ObjectId,
) {
    let query = doc! {
        "_id": {"$in": user_ids}
    };

    let update = doc! {
        "$addToSet": {
            coll_name: id
        }
    };

    conn.users
        .update_many(query, update, None)
        .await
        .unwrap_or_else(|_| {
            panic!("failed to add id {} to user collection {}", id, coll_name)
        });
}
