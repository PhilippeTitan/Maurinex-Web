# netlify/functions/get_translation.py

import json
from googletrans import Translator

def handler(event, context):
    try:
        if event['httpMethod'] != 'POST':
            return {
                'statusCode': 405,
                'body': json.dumps({'message': 'Method Not Allowed'})
            }

        body = json.loads(event['body'])
        original_text = body.get('newText')
        target_languages = body.get('targetLanguages', ['fr', 'es'])
        key = body.get('key') # Pass the key through

        if not original_text:
            return {
                'statusCode': 400,
                'body': json.dumps({'message': 'newText field is required'})
            }

        translator = Translator()
        proposals = {}

        for lang in target_languages:
            try:
                translated = translator.translate(original_text, src='en', dest=lang)
                proposals[lang] = translated.text
            except Exception as e:
                print(f"Could not translate to {lang}: {e}")
                proposals[lang] = f"Error translating to {lang}."

        # The response structure should mimic the old translationProposal.js function
        # to ensure compatibility with admin-proposals.js.
        # Note: We don't have the 'old' translations here, but the frontend can handle that.
        # The most important parts are the key, the original text, and the proposals.
        response_data = {
            'key': key,
            'original': original_text,
            'proposals': proposals,
            'old': {}, # Sending empty 'old' values for now.
            'warnings': [] # Sending empty 'warnings' for now.
        }

        return {
            'statusCode': 200,
            'body': json.dumps(response_data)
        }

    except Exception as e:
        print(f"An error occurred: {e}")
        return {
            'statusCode': 500,
            'body': json.dumps({'error': str(e)})
        }
