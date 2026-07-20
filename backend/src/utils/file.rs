use rocket::{
    data::ToByteUnit,
    form::{DataField, FromFormField},
    fs::FileName,
};

pub struct File<'v> {
    pub file_name: Option<&'v FileName>,
    pub data: Vec<u8>,
}

#[rocket::async_trait]
impl<'v> FromFormField<'v> for File<'v> {
    async fn from_data(
        field: DataField<'v, '_>,
    ) -> rocket::form::Result<'v, Self> {
        let stream = field.data.open(u32::MAX.bytes());
        let bytes = stream.into_bytes().await?;

        Ok(File {
            file_name: field.file_name,
            data: bytes.value,
        })
    }
}
