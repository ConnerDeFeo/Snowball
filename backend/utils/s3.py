from concurrent.futures import ThreadPoolExecutor

from botocore.exceptions import ClientError

from utils.aws_clients import s3_client

BUCKET_NAME = "snowball-documents-bucket"
MAX_READ_WORKERS = 16
client = s3_client()

def store(key: str, body: bytes):
    client.put_object(Bucket=BUCKET_NAME, Key=key, Body=body)

def retrieve(key: str) -> bytes:
    response = client.get_object(Bucket=BUCKET_NAME, Key=key)
    return response["Body"].read()

# None if the key doesn't exist.
def retrieve_or_none(key: str) -> bytes | None:
    try:
        return retrieve(key)
    except ClientError as e:
        if e.response["Error"]["Code"] == "NoSuchKey":
            return None
        raise

# Reads many objects in parallel, returned in the order of `keys`.
def retrieve_many(keys: list[str]) -> list[bytes]:
    with ThreadPoolExecutor(max_workers=MAX_READ_WORKERS) as pool:
        return list(pool.map(retrieve, keys))

def list_keys(prefix: str) -> list[str]:
    paginator = client.get_paginator("list_objects_v2")
    keys = []
    for page in paginator.paginate(Bucket=BUCKET_NAME, Prefix=prefix):
        keys += [obj["Key"] for obj in page.get("Contents", [])]
    return keys
