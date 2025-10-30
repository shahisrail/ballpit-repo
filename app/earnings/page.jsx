"use client";
import { useEffect, useState } from "react";
import { TransactionItem } from "./TransactionItem";
import Header from "@/app/components/Header";
import Modal from "@/app/components/Modal";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useAuth } from "../contexts/AuthProvider";

const formatTimestamp = (seconds, nanoseconds) => {
    const date = new Date(seconds * 1000); // Convert seconds to milliseconds
    return date.toLocaleDateString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
    });
};

export default function EarningsPage() {
    const { data: session } = useSession();
    const { user } = useAuth();
    const [activetab, setActiveTab] = useState("overview");
    const tabs = [
        { id: 'overview', label: 'Overview', isActive: true },
        { id: 'transaction', label: 'Transaction', isActive: false }
    ];
    const [sort, setSort] = useState(false); // false = Oldest First, true = Newest First
    const [show, setshow] = useState(false);
    const router = useRouter();
    const [transactions, setTransaction] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch(`/api/transaction?id=${session.user.id}`, {
                    method: "GET",
                    headers: {
                        'Content-Type': "application/json",
                    }
                });
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }

                const data = await response.json();

                // Sort data initially based on the `sort` state
                const sortedData = data.sort((a, b) => {
                    const dateA = a.createdAt.seconds;
                    const dateB = b.createdAt.seconds;
                    return sort ? dateB - dateA : dateA - dateB; // Newest First or Oldest First
                });

                setTransaction(sortedData);
            } catch (error) {
                console.error('Error fetching transactions:', error); // Handle errors
            }
        };
        if (session) fetchData();
    }, [session, sort]); // Re-fetch and sort when `sort` changes

    // Function to sort transactions dynamically
    const handleSortChange = (isNewestFirst) => {
        setSort(isNewestFirst);
        const sortedTransactions = [...transactions].sort((a, b) => {
            const dateA = a.createdAt.seconds;
            const dateB = b.createdAt.seconds;
            return isNewestFirst ? dateB - dateA : dateA - dateB;
        });
        setTransaction(sortedTransactions);
    };
    return (
        <div className="flex overflow-hidden flex-col justify-center w-full bg-white ">
            <Header text="Earnings" routing="/profile" />
            <nav className="flex gap-2 px-4 w-full text-base font-medium tracking-normal leading-none text-center whitespace-nowrap bg-white border-b border-zinc-200 min-h-[56px]">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        role="tab"
                        tabIndex={0}
                        className={`flex-1 shrink self-stretch h-full ${activetab == tab.id
                            ? 'border-b-2 border-black text-zinc-950'
                            : 'text-zinc-400'
                            }`}
                        onClick={() => setActiveTab(tab.id)}
                    >
                        {tab.label}
                    </button>
                ))}
            </nav>

            {user && activetab == "overview" ? (
                <main className="flex flex-col flex-1 w-full">
                    <section className="flex overflow-hidden flex-col px-6 pt-[3vh] pb-6 w-full border-b border-zinc-200">
                        <div className="flex flex-col w-full">
                            <div className="flex flex-col w-full">
                                <div className="text-sm font-medium tracking-normal leading-none text-gray-600">
                                    WALLET BALANCE:
                                </div>
                                <div className="mt-1 text-3xl font-semibold tracking-tighter leading-none text-black">
                                    {user.coin}
                                </div>
                            </div>
                            <div className="flex gap-4 items-center mt-[2vh] w-full text-base font-medium tracking-normal leading-none">
                                <button className="flex flex-col justify-center items-center self-stretch px-6 py-4 my-auto text-white whitespace-nowrap bg-indigo-600 min-h-[56px] rounded-[888px]" onClick={() => router.push("/earnings/withdraw")}>
                                    <div className="flex items-center">
                                        <img
                                            loading="lazy"
                                            src="/assets/svgs/withdrawal.svg"
                                            alt=""
                                            className="object-contain shrink-0 self-stretch my-auto w-6 aspect-square"
                                        />
                                        <span className="gap-2 self-stretch px-3 my-auto text-ellipsis">
                                            Withdraw
                                        </span>
                                    </div>
                                </button>
                                <button className="flex-1 shrink gap-2.5 self-stretch px-6 my-auto text-center text-black bg-white rounded-full border border-solid border-zinc-200 min-h-[56px] text-ellipsis">
                                    View Transactions
                                </button>
                            </div>
                        </div>
                    </section>

                    <section className="flex overflow-hidden flex-col justify-center p-[2vh] w-full">
                        <div className="flex flex-col w-full">
                            <h2 className="text-lg font-medium tracking-tight leading-none text-black">
                                Recent Transactions
                            </h2>
                            <div className="overflow-y-scroll max-h-[47vh] flex flex-col mt-[2vh] px-5 w-full">
                                {transactions && transactions.map((transaction, index) => (
                                    <TransactionItem
                                        key={index}
                                        type={transaction.type ? "Gift Received" : "Withdrawal"}
                                        date={formatTimestamp(transaction.createdAt.seconds, transaction.createdAt.nanoseconds)}
                                        amount={transaction.amount}
                                        iconSrc={transaction.type ? "/assets/svgs/receive.svg" : "/assets/svgs/withdraw.svg"}
                                        isWithdrawal={!transaction.type}
                                        gift={transaction.gift || ""}
                                        sender={transaction.sender || ""}
                                        email={transaction.email || ""}
                                    />
                                ))}
                            </div>
                        </div>
                    </section>
                </main>
            ) : (
                <>
                    <div className="flex flex-1 shrink justify-center items-center basis-0 size-full max-w-[50vw]">
                        <div className="h-14 flex flex-1 shrink gap-4 px-4 items-center self-stretch my-auto w-full bg-white border-b basis-0">
                            <div className="flex flex-1 shrink gap-3 items-center self-stretch my-auto basis-0 ">
                                <img
                                    loading="lazy"
                                    src="/assets/svgs/sort.svg"
                                    alt="Sort icon"
                                    className="object-contain shrink-0 self-stretch my-auto w-6 aspect-square"
                                />
                                <div className="flex flex-1 shrink gap-2 items-center self-stretch my-auto basis-0 " onClick={() => setshow(true)}>
                                    <div className="self-stretch my-auto font-medium tracking-tight leading-none">
                                        Sort By:
                                    </div>
                                    <div className="flex-1 shrink self-stretch my-auto tracking-normal basis-0">
                                        {sort ? "Newest First" : "Oldest First"}
                                    </div>
                                </div>
                            </div>
                            <img
                                loading="lazy"
                                src="/assets/svgs/dropdown.svg"
                                alt="Dropdown arrow"
                                className="object-contain shrink-0 self-stretch my-auto w-6 aspect-square"
                            />
                        </div>
                    </div>
                    <div className="flex flex-col flex-1 w-full">
                        <div className="flex overflow-hidden flex-col justify-center px-2 w-full">
                            <div className="overflow-y-scroll max-h-[69vh] px-4 flex flex-col w-full">
                                {transactions && transactions.map((transaction, index) => (
                                    <TransactionItem
                                        key={index}
                                        type={transaction.type ? "Gift Received" : "Withdrawal"}
                                        date={formatTimestamp(transaction.createdAt.seconds, transaction.createdAt.nanoseconds)}
                                        amount={transaction.amount}
                                        iconSrc={transaction.type ? "/assets/svgs/receive.svg" : "/assets/svgs/withdraw.svg"}
                                        isWithdrawal={!transaction.type}
                                        gift={transaction.gift || ""}
                                        sender={transaction.sender || ""}
                                        email={transaction.email || ""}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                    <Modal isOpen={show} overlayClassName="animate-slideUp" onClose={() => setshow(false)}>
                        <div className="flex flex-col px-6 pt-[3vh] max-w-[414px]">
                            <div className="flex flex-col w-full">
                                <div className="flex flex-col w-full">
                                    <div className="text-2xl font-semibold tracking-tight leading-none text-black">
                                        Sort By
                                    </div>
                                    <div className="mt-2 text-lg tracking-normal leading-none text-gray-600">
                                        Select your preferred sorting order
                                    </div>
                                </div>
                                <div className="flex flex-col mt-4 w-full text-base font-medium tracking-normal leading-none">
                                    <label className={`flex items-center py-5 w-full ${sort ? 'text-indigo-600' : 'text-black'} bg-white min-h-[64px] rounded-[800px]`}>
                                        <input
                                            type="radio"
                                            name="sortOrder"
                                            value="newest"
                                            className="hidden"
                                            checked={sort}
                                            onChange={() => handleSortChange(true)}
                                        />
                                        <div className="flex gap-3 items-center self-stretch my-auto">
                                            <div className={`w-4 h-4 border-2 rounded-full flex items-center justify-center ${sort ? 'border-indigo-600' : 'border-gray-400'}`}>
                                                {sort && <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>}
                                            </div>
                                            <div className="self-stretch my-auto">Newest First</div>
                                        </div>
                                    </label>
                                    <label className={`flex items-center py-5 w-full ${!sort ? 'text-indigo-600' : 'text-black'} bg-white min-h-[64px] rounded-[800px]`}>
                                        <input
                                            type="radio"
                                            name="sortOrder"
                                            value="oldest"
                                            className="hidden"
                                            checked={!sort}
                                            onChange={() => handleSortChange(false)}
                                        />
                                        <div className="flex gap-3 items-center self-stretch my-auto">
                                            <div className={`w-4 h-4 border-2 rounded-full flex items-center justify-center ${!sort ? 'border-indigo-600' : 'border-gray-400'}`}>
                                                {!sort && <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>}
                                            </div>
                                            <div className="self-stretch my-auto">Oldest First</div>
                                        </div>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </Modal>
                </>
            )}
        </div >
    );
}