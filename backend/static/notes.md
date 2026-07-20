Examples



- [ ] Write tests for login route
- [ ] Adding authentication guards
- [ ] Setup docker file for development
- [ ] Rewrite write practice tests apis


Will use: https://github.com/djedi23/mongodb-gridfs-rs

- [ ] /gfs/high-schools/files/update/{id}   -> POST     : Upload file to the given high school. Expects a 'uploadedFile' key in form-data containing the file.

 - [ ] /gfs/colleges/files/update/{id}       -> POST     : Upload file to the given college. Expects a 'uploadedFile' key in form-data containing the file.

- [ ] /gfs/tests/                         -> GET      : Get all tests.
- [ ] /gfs/tests/download/{id}            -> GET      : Download test with requested ID.
- [ ] /gfs/tests/delete                   -> DELETE   : Delete test or folder. Needs the full path as a query parameter.
- [ ] /gfs/tests/new                      -> POST     : Upload test. Expects a 'uploadedFile' key containing the file and a 'name' in form-data. Needs the full path as a query parameter.
- [ ] /gfs/tests/new-folder               -> POST     : Creates a new test folder. Expects 'name' in form-data. Needs the full path as a query parameter.

- [ ] /gfs/files/                         -> GET      : Get all files.
- [ ] /gfs/files/download/{id}            -> GET      : Download file with requested ID.
- [ ] /gfs/files/delete/{id}              -> DELETE   : Delete file with requested ID.
- [ ] /gfs/files/new                      -> POST     : Upload file. Expects a 'uploadedFile' key containing the file, a 'name', and a 'description' in form-data.
- [ ] /gfs/files/update/{id}                -> PUT      : Edit file with requested ID. Expects same as 'files/new'.

- [ ] /gfs/users/pfp/{email}              -> GET      : Fetch the profile picture of the given user.
- [ ] /gfs/users/pfp/{email}              -> POST     : Upload profile picture for the given user. Expects a 'uploadedFile' key containing the file in form-data.
```

- [ ] Intergrate fronted
