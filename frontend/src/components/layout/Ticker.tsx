'use client'

export function Ticker() {
    const marqueeContent = [
        { user: '0x32...a9', action: 'Bought', amount: '2.5 BNB', token: 'PEPE', profit: '+120%' },
        { user: '0x88...bb', action: 'Sold', amount: '0.5 BNB', token: 'DOGE', profit: '+15%' },
        { user: '0x12...cc', action: 'Created', amount: 'Token', token: 'ELON', profit: 'NEW' },
        { user: '0x99...dd', action: 'Bought', amount: '10 BNB', token: 'FLOKI', profit: '+300%' },
        { user: '0x44...ee', action: 'Sold', amount: '1.2 BNB', token: 'SHIB', profit: '-5%' },
        { user: '0x77...ff', action: 'Bought', amount: '5.0 BNB', token: 'WIF', profit: '+50%' },
    ]

    // Duplicate for seamless loop
    const items = [...marqueeContent, ...marqueeContent, ...marqueeContent]

    return (
        <div className="h-10 bg-[#0B1120] border-b border-[#1e293b] overflow-hidden flex items-center relative z-30">
            <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-[#0B1120] to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-[#0B1120] to-transparent z-10 pointer-events-none" />

            <div className="animate-ticker-infinite flex items-center gap-8 whitespace-nowrap pl-4">
                {items.map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs font-mono font-medium">
                        <span className="text-[#ADFF00]">[{item.action}]</span>
                        <span className="text-slate-400">{item.user}</span>
                        <span className="text-slate-200 font-bold">{item.amount}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[10px] bg-slate-800 ${item.action === 'Sold' ? 'text-orange-400' : 'text-blue-400'}`}>
                            {item.token}
                        </span>
                        {item.profit !== 'NEW' && (
                            <span className={item.profit.startsWith('+') ? 'text-green-500' : 'text-red-500'}>
                                {item.profit}
                            </span>
                        )}
                    </div>
                ))}
            </div>
        </div>
    )
}
