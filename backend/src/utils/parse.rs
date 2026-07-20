use crate::models::common::SchemaId;
use mongodb::bson::oid::ObjectId;
use percent_encoding::{utf8_percent_encode, AsciiSet, CONTROLS};

pub fn parse_string_to_object_id(id: &str) -> Result<ObjectId, String> {
    if let Ok(id) = id.parse::<ObjectId>() {
        return Ok(id);
    }
    Err(String::from("Invalid id"))
}

pub fn to_document<T: serde::Serialize>(data: &T) -> mongodb::bson::Document {
    mongodb::bson::to_bson(&data)
        .expect("Failed to convert to bson")
        .as_document()
        .expect("Bson wasn't a valid document")
        .to_owned()
}

pub fn schema_id_to_object_id(id: &SchemaId) -> ObjectId {
    id.0
}

pub fn parse_url(path: &str) -> String {
    const FRAGMENT: &AsciiSet =
        &CONTROLS.add(b' ').add(b'"').add(b'<').add(b'>').add(b'`');

    utf8_percent_encode(path, FRAGMENT).to_string()
}

pub fn join_urls(root: &str, second_path: &str) -> String {
    if root.is_empty() {
        return format!("/{}", second_path);
    } else if second_path.is_empty() {
        return root.to_owned();
    }

    if !root.ends_with('/') {
        format!("{}/{}", root, second_path)
    } else if let Some(stripped) = second_path.strip_prefix('/') {
        return format!("{}{}", root, stripped);
    } else {
        return format!("{}{}", root, second_path);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn should_fail_parse_obid() {
        assert_eq!(
            parse_string_to_object_id("12"),
            Err("Invalid id".to_owned())
        )
    }

    #[test]
    fn should_succeed_parsing_obid() {
        let id = "5f28ba58af0ee3539cf09cca";
        let expect = id.parse::<mongodb::bson::oid::ObjectId>().unwrap();
        assert_eq!(parse_string_to_object_id(id).unwrap(), expect);
    }
}
