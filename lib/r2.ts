import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

type R2Config = {
  bucket: string;
  client: S3Client;
};

let cachedConfig: R2Config | null = null;

function required(name: string) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} is required for profile photo storage.`);
  }
  return value;
}

function getR2Config(): R2Config {
  if (cachedConfig) return cachedConfig;

  const accountId = required("R2_ACCOUNT_ID");
  const accessKeyId = required("R2_ACCESS_KEY_ID");
  const secretAccessKey = required("R2_SECRET_ACCESS_KEY");
  const bucket = required("R2_BUCKET_NAME");

  cachedConfig = {
    bucket,
    client: new S3Client({
      region: "auto",
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId,
        secretAccessKey
      }
    })
  };

  return cachedConfig;
}

export async function putPrivateObject(storageKey: string, body: Uint8Array, contentType: string) {
  const { bucket, client } = getR2Config();
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: storageKey,
      Body: body,
      ContentType: contentType,
      CacheControl: "private, max-age=300"
    })
  );
}

export async function getPrivateObject(storageKey: string) {
  const { bucket, client } = getR2Config();
  return client.send(
    new GetObjectCommand({
      Bucket: bucket,
      Key: storageKey
    })
  );
}

export async function getPrivateObjectSignedUrl(storageKey: string) {
  const { bucket, client } = getR2Config();
  const configuredTtl = Number(process.env.R2_SIGNED_URL_TTL_SECONDS ?? "300");
  const expiresIn = Number.isFinite(configuredTtl)
    ? Math.min(Math.max(Math.trunc(configuredTtl), 60), 3600)
    : 300;

  return getSignedUrl(
    client,
    new GetObjectCommand({
      Bucket: bucket,
      Key: storageKey
    }),
    { expiresIn }
  );
}

export async function deletePrivateObject(storageKey: string) {
  const { bucket, client } = getR2Config();
  await client.send(
    new DeleteObjectCommand({
      Bucket: bucket,
      Key: storageKey
    })
  );
}
