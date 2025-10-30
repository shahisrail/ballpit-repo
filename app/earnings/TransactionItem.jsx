import { useRouter } from "next/navigation";
import * as React from "react";

export function TransactionItem({ 
  type, 
  date, 
  amount, 
  iconSrc, 
  isWithdrawal,
  gift,
  sender,
  email
}) {
  const router = useRouter();

  const detail = () => {
    if(!isWithdrawal) {
      router.push('/earnings/trandetails');
      sessionStorage.setItem('amount', amount);
      sessionStorage.setItem('gift', JSON.stringify(gift));
      sessionStorage.setItem('date', date);
      sessionStorage.setItem('sender', JSON.stringify(sender));
    }
    else {
      router.push('/earnings/trandetails2');
      sessionStorage.setItem('amount', amount);
      sessionStorage.setItem('date', date);
      sessionStorage.setItem('email', email);
    }
  }

  return (
    <div className="flex gap-4 items-center mt-[2vh] w-full" onClick={() => detail()}>
      <div className={`flex flex-col justify-center items-center self-stretch px-2.5 my-auto w-12 h-12 ${isWithdrawal ? 'bg-rose-50' : 'bg-emerald-50'} min-h-[48px] rounded-[900px]`}>
        <img
          loading="lazy"
          src={iconSrc}
          alt={isWithdrawal ? "Withdrawal icon" : "Gift received icon"}
          className="object-contain w-6 aspect-square"
        />
      </div>
      <div className="flex flex-1 shrink cursor-pointer gap-4 items-center self-stretch my-auto text-base basis-5 min-w-[240px]">
        <div className="flex flex-col flex-1 shrink self-stretch my-auto basis-0">
          <div className="font-semibold tracking-tight leading-none text-black">
            {type}
          </div>
          <div className="mt-1 tracking-normal text-zinc-400">
            {date}
          </div>
        </div>
        {!isWithdrawal ? (
          <div className="flex flex-col justify-center items-end self-stretch my-auto text-right">
            <div className="font-medium tracking-tight leading-none text-emerald-500">
              + {amount} Coins
            </div>
            <div className="mt-1 tracking-normal text-black text-ellipsis">
              ${Number(amount * 74/7000).toFixed(2)}
            </div>
          </div>
        ) : (
          <div className="self-stretch my-auto font-medium tracking-tight leading-none text-right text-red-500 whitespace-nowrap">
            -${Number(amount * 74/7000).toFixed(2)}
          </div>
        )}
      </div>
    </div>
  );
}