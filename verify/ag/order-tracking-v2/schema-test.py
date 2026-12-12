"""Validate the preview payloads against the sealed contract Git object."""
import copy
import json
import subprocess
import sys
from pathlib import Path

from jsonschema import Draft202012Validator, FormatChecker
from referencing import Registry, Resource

commit = "6929b260eba460e1a479bd4889aef5aad9e72000"
source = sys.argv[1]
names = ("order-tracking-v2.request", "order-tracking-v2.response", "mto-request-tracking-v2.response")


def show_schema(name):
    data = subprocess.check_output(
        ["git", "-C", source, "show", f"{commit}:contracts/{name}.schema.json"]
    )
    schema = json.loads(data)
    Draft202012Validator.check_schema(schema)
    return schema


schemas = tuple(show_schema(name) for name in names)
registry = Registry().with_resources(
    (schema["$id"], Resource.from_contents(schema)) for schema in schemas
)
lookup, order_validator, request_validator = (
    Draft202012Validator(schema, registry=registry, format_checker=FormatChecker())
    for schema in schemas
)
fixtures = json.loads(subprocess.check_output(
    ["node", "--input-type=module", "--eval",
     """import { scenarios, outcomePayload } from './fixtures.mjs';
     import { requestFixtures } from './request-fixtures.mjs';
     console.log(JSON.stringify({ order: Object.fromEntries(Object.entries(scenarios).map(([k,v]) => [k,v.payload])),
       request: requestFixtures, exception: outcomePayload('new-order','exception') }));"""],
    cwd=Path(__file__).resolve().parent,
))
lookup.validate(dict(orderNumber="#SV10481", email="fixture@example.test", mode="all", market="us"))

for label, fixture in fixtures["order"].items():
    order_validator.validate(fixture)
    print("PASS Order", label)
order_validator.validate(fixtures["exception"])
ordinary_combined = copy.deepcopy(fixtures["order"]["air"])
ordinary_combined["order"]["shippingMode"] = ordinary_combined["supportContext"]["shippingMode"] = "COMBINED_AIR"
order_validator.validate(ordinary_combined)
undecided = copy.deepcopy(fixtures["order"]["track-b"])
undecided["order"].update(shippingMode=None, combineNonAirNotice=None)
undecided["supportContext"]["shippingMode"] = None
undecided["parcels"] = []
order_validator.validate(undecided)
print("PASS Order exception, ordinary combined without notice, Track B with undecided shipping")

for label, fixture in fixtures["request"].items():
    request_validator.validate(fixture)
    print("PASS MTO", label)
customer_declined = copy.deepcopy(fixtures["request"]["declined"])
customer_declined["status"] = customer_declined["request"]["status"] = "declined_by_user"
request_validator.validate(customer_declined)

unpublished = copy.deepcopy(fixtures["order"]["sea"])
unpublished["parcels"][0]["milestones"][0]["synced"] = False
assert not order_validator.is_valid(unpublished)
prepayment = copy.deepcopy(fixtures["request"]["research"])
prepayment["linkedOrder"] = fixtures["request"]["linked"]["linkedOrder"]
assert not request_validator.is_valid(prepayment)
terminal_with_action = copy.deepcopy(fixtures["request"]["declined"])
terminal_with_action["allowedActions"] = ["cancel"]
assert not request_validator.is_valid(terminal_with_action)
print("PASS negative: unpublished milestone, unverified prepayment projection, terminal action")
