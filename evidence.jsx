import React from 'react'
export function Evidence({item,clear}){
 const color=['#ec9032','#b84063','#137e73'][Number(item.id==='24')+2*Number(item.id==='31')]
 const uid='light'+item.id+clear
 return <svg viewBox={clear?'95 100 230 144':'0 0 420 264'} className="w-full rounded-lg" role="img" aria-label={clear?'Replacement label showing ₹'+(item.shown??item.price):'Original shelf with the price obscured by glare'}>
 <defs><linearGradient id={uid}><stop stopColor="#152923"/><stop offset=".48" stopColor="#647064"/><stop offset="1" stopColor="#273933"/></linearGradient></defs>
 <rect width="420" height="264" fill={'url(#'+uid+')'}/>
 {[-1,0,1,2,3,4].map(i=><g key={i} transform={'translate('+(i*88)+' 0)'}><rect x="28" y="7" width="33" height="22" rx="4" fill="#ddd4bd"/><rect x="9" y="25" width="72" height="142" rx="21" fill={color}/><rect x="11" y="57" width="68" height="85" fill="#fff3d8"/><text x="45" y="85" textAnchor="middle" fontFamily="Georgia" fontSize="21" fill="#203629">{item.product}</text><circle cx="45" cy="109" r="15" fill={color}/><path d="M44 98q0-15 14-12q-2 12-14 12" fill="#265743"/><rect x="16" y="33" width="5" height="112" rx="2" fill="white" opacity=".22"/></g>)}
 <rect y="167" width="420" height="97" fill="#21302e"/><rect y="167" width="420" height="57" fill="#a69e89"/><rect x="122" y="170" width="176" height="51" rx="3" fill="#fff7ca"/>
 <text x="132" y="190" fontSize="13" fill="#272721">{item.product} · 500 ml</text><text x="132" y="209" fontSize="10">SINGLE BOTTLE</text><text x="216" y="206" fontWeight="bold" fontSize="29">{clear?'₹'+(item.shown??item.price):''}</text>
 {!clear&&<><path d="M120 0H226L348 264H242Z" fill="white" opacity=".35"/><ellipse cx="253" cy="196" rx="68" ry="26" fill="white" style={{filter:'blur(8px)'}}/></>}
 </svg>
}
