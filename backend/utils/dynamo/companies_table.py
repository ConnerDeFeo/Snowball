from utils.aws_clients import dynamo_client

TABLE_NAME = "snowball_companies"
client = dynamo_client()
table = client.Table(TABLE_NAME)

# Item: tckr, years_loaded (number set of filing years fetched), no_earlier
# (nothing exists before the oldest loaded year), last_graded_at.
# Each writer touches only its own attributes, so they never overwrite each other.

def get(tckr: str) -> dict | None:
    return table.get_item(Key={"tckr": tckr}).get("Item")

# Sorted filing years already fetched for the ticker.
def get_years_loaded(tckr: str) -> list[int]:
    item = get(tckr) or {}
    return sorted(int(y) for y in item.get("years_loaded", []))

def add_years(tckr: str, years: list[int]) -> None:
    table.update_item(
        Key={"tckr": tckr},
        UpdateExpression="ADD years_loaded :years",
        ExpressionAttributeValues={":years": set(years)},
    )

def set_no_earlier(tckr: str) -> None:
    table.update_item(
        Key={"tckr": tckr},
        UpdateExpression="SET no_earlier = :t",
        ExpressionAttributeValues={":t": True},
    )

# Stamps the ticker's last checklist run so /companies can sort by it.
def mark_graded(tckr: str, last_graded_at: str) -> None:
    table.update_item(
        Key={"tckr": tckr},
        UpdateExpression="SET last_graded_at = :t",
        ExpressionAttributeValues={":t": last_graded_at},
    )

def scan_all() -> list[dict]:
    items = []
    kwargs = {}
    while True:
        response = table.scan(**kwargs)
        items.extend(response.get("Items", []))
        if "LastEvaluatedKey" not in response:
            return items
        kwargs["ExclusiveStartKey"] = response["LastEvaluatedKey"]
