import sys
from datetime import datetime
from getpass import getpass

import requests
from openpyxl import load_workbook

API_URL = 'http://localhost:3000/api'
HEADERS = ['Box', 'Serial', 'Asset tag']
HEADER_ROW = 5


def to_text(value):
    if value is None:
        return None
    if isinstance(value, datetime):
        return value.strftime('%Y-%m-%d')
    if isinstance(value, float) and value.is_integer():
        value = int(value)
    return str(value).strip()


def read_spreadsheet(path):
    sheet = load_workbook(path, data_only=True).active

    headers = [to_text(cell.value) for cell in sheet[HEADER_ROW][:3]]
    if headers != HEADERS:
        sys.exit(f'Row {HEADER_ROW} must be: {", ".join(HEADERS)}')

    details = {
        'brand': to_text(sheet['B1'].value),
        'model': to_text(sheet['B2'].value),
        'purchase_date': to_text(sheet['B3'].value)
    }

    laptops = []
    for box, serial, asset_tag in sheet.iter_rows(min_row=HEADER_ROW + 1, max_col=3, values_only=True):
        if serial is None and asset_tag is None:
            continue
        laptops.append({'box': to_text(box), 'serial': to_text(serial), 'asset_tag': to_text(asset_tag)})

    return details, laptops


def login():
    session = requests.Session()
    username = input('Username: ')
    password = getpass('Password: ')

    response = session.post(f'{API_URL}/auth/login', json={'username': username, 'password': password})
    if response.status_code != 200:
        sys.exit(response.json()['error'])
    return session


def add_laptops(session, details, laptops):
    added = 0
    skipped = []

    for laptop in laptops:
        response = session.post(f'{API_URL}/devices', json={**details, **laptop})

        if response.status_code == 201:
            added += 1
        else:
            skipped.append(f"Box {laptop['box']}: {response.json()['error']}")

    print(f'Added: {added}')
    print(f'Skipped: {len(skipped)}')
    for message in skipped:
        print(message)

def main():
    if len(sys.argv) != 2:
        sys.exit('Usage: python import_devices.py shipment.xlsx')

    details, laptops = read_spreadsheet(sys.argv[1])
    print(f'Laptops found: {len(laptops)}')

    session = login()
    add_laptops(session, details, laptops)


if __name__ == '__main__':
    main()
