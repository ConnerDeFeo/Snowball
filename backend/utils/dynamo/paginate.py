# Runs a DynamoDB query or scan to the end, past the 1MB-per-response cap.
def collect(operation, **kwargs) -> list[dict]:
    items = []
    while True:
        response = operation(**kwargs)
        items.extend(response.get("Items", []))
        if "LastEvaluatedKey" not in response:
            return items
        kwargs["ExclusiveStartKey"] = response["LastEvaluatedKey"]
