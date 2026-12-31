def get_station_inventory(station):
    batteries = station.batteries.select_related('model').all()
    items = [
        {
            'id': b.id,
            'battery_code': b.battery_code,
            'serial_number': b.serial_number,
            'model_id': b.model_id,
            'model_name': b.model.name,
            'voltage': str(b.model.voltage),
            'capacity_ah': str(b.model.capacity_ah),
            'status': b.status,
            'cycle_count': b.cycle_count,
        }
        for b in batteries
    ]
    return {'station_id': station.id, 'station_name': station.name, 'batteries': items}


def get_station_transactions(station, limit=50):
    swaps = station.swap_transactions.select_related(
        'customer__user', 'returned_battery', 'issued_battery', 'processed_by'
    )[:limit]
    return [
        {
            'id': s.id,
            'transaction_code': s.transaction_code,
            'customer_code': s.customer.customer_code,
            'customer_name': s.customer.user.get_full_name() or s.customer.user.username,
            'returned_battery_code': s.returned_battery.battery_code if s.returned_battery else None,
            'issued_battery_code': s.issued_battery.battery_code,
            'status': s.status,
            'swap_time': s.swap_time,
        }
        for s in swaps
    ]
