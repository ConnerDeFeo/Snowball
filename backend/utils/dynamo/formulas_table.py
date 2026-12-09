from boto3.dynamodb.conditions import Key
from utils.aws_clients import dynamo_client

TABLE_NAME = "snowball_formulas"
client = dynamo_client()
table = client.Table(TABLE_NAME)

def query(tckr: str) -> list[dict]:
    items = []
    kwargs = {"KeyConditionExpression": Key("tckr").eq(tckr)}
    while True:
        response = table.query(**kwargs)
        items.extend(response.get("Items", []))
        if "LastEvaluatedKey" not in response:
            return items
        kwargs["ExclusiveStartKey"] = response["LastEvaluatedKey"]

def put(tckr: str, formula_id: str, **fields):
    table.put_item(Item={"tckr": tckr, "formula_id": formula_id, **fields})

def delete(tckr: str, formula_id: str):
    table.delete_item(Key={"tckr": tckr, "formula_id": formula_id})
