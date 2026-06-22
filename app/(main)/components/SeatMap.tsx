'use client';

interface Seat {
  id: string;
  row: string;
  number: number;
  type: string;
}

export default function SeatMap({ seats }: { seats: Seat[] }) {
  const grouped = seats.reduce((acc: any, seat) => {
    if (!acc[seat.row]) acc[seat.row] = [];
    acc[seat.row].push(seat);
    return acc;
  }, {});

  return (
    <div className="flex flex-col gap-2">
      {Object.keys(grouped).map((row) => (
        <div key={row} className="flex gap-2 items-center">
          <span className="w-6">{row}</span>

          {grouped[row].map((seat: Seat) => (
            <div
              key={seat.id}
              className={`w-8 h-8 flex items-center justify-center text-xs rounded
                ${
                  seat.type === 'VIP'
                    ? 'bg-yellow-400'
                    : 'bg-gray-300'
                }
              `}
            >
              {seat.number}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}