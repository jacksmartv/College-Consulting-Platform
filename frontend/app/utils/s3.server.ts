import { PassThrough } from 'stream'
import AWS from 'aws-sdk'
import type { UploadHandler } from '@remix-run/node'
import { writeAsyncIterableToWritable } from '@remix-run/node'

const STORAGE_ACCESS_KEY = process.env.STORAGE_ACCESS_KEY_S3
const STORAGE_SECRET = process.env.STORAGE_SECRET_S3
const STORAGE_REGION = process.env.STORAGE_REGION_S3 || 'us-west-2'
const STORAGE_BUCKET = process.env.STORAGE_BUCKET_S3

if (!STORAGE_ACCESS_KEY || !STORAGE_SECRET || !STORAGE_BUCKET)
	throw new Error('STORAGE_ACCESS_KEY_S3, STORAGE_SECRET_S3 and STORAGE_BUCKET_S3 environment variables must be set')

const uploadStream = ({ Key }: Pick<AWS.S3.Types.PutObjectRequest, 'Key'>) => {
	const s3 = new AWS.S3({
		credentials: {
			accessKeyId: STORAGE_ACCESS_KEY,
			secretAccessKey: STORAGE_SECRET
		},
		region: STORAGE_REGION
	})
	const pass = new PassThrough()
	return {
		writeStream: pass,
		promise: s3.upload({ Bucket: STORAGE_BUCKET, Key, Body: pass }).promise()
	}
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function uploadStreamToS3(data: any, filename: string) {
	const stream = uploadStream({
		Key: filename
	})
	await writeAsyncIterableToWritable(data, stream.writeStream)
	const file = await stream.promise
	return file.Location
}

export const s3UploadHandler: UploadHandler = async ({
	name,
	filename,
	data
}) => {
	if (name !== 'calendarUrl' && name !== 'appsGuideUrl')
		return undefined

	const uploadedFileLocation = await uploadStreamToS3(data, filename + '')
	return uploadedFileLocation
}
