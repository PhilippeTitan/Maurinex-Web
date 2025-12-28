import json

def handler(event, context):
    # This is a simple test function.
    # It ignores the input and returns a fixed, valid JSON response.
    response_body = {
        "key": "test.key",
        "original": "Test Input",
        "proposals": {
            "fr": "Bonjour le monde",
            "es": "Hola Mundo"
        },
        "old": {},
        "warnings": ["This is a test response from the simplified function."]
    }
    
    return {
        "statusCode": 200,
        "headers": { "Content-Type": "application/json" },
        "body": json.dumps(response_body)
    }