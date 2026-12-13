"""Validate both planning contracts from the repository root with python-jsonschema."""
from pathlib import Path
import json
from jsonschema import Draft202012Validator

for contract, instance in [
    ('schemas/curriculum-module-index.schema.json', 'curriculum-module-index.json'),
    ('docs/templates/l4-l6-course-template.schema.json', 'docs/templates/l4-l6-course-template.example.json'),
]:
    schema = json.loads(Path(contract).read_text(encoding='utf8'))
    Draft202012Validator.check_schema(schema)
    Draft202012Validator(schema).validate(json.loads(Path(instance).read_text(encoding='utf8')))
    print('PASS', instance)
