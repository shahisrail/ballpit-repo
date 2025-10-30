import { useRouter } from "next/navigation";
import ChatStatus from "./ChatStatus";
import Avatar from "@/app/components/Avatar";

const ChatHeader = ({ name, status, avatar, url }) => {
	const router = useRouter();

	return (
		<div className="w-full h-10 flex my-4">
			<button className="p-2.5 mr-4" onClick={() => router.back()}>
				<img
					loading="lazy"
					src={avatar}
					alt=""
					className="object-contain self-stretch my-auto w-5 aspect-square"
				/>
			</button>
			<div className="flex flex-grow flex-row">
				{url && (
					<Avatar
						src={url}
						className="border-solid border-[0.5px] border-Grey-500 object-cover rounded-full h-12 w-12"
					/>
				)}
				<div className="flex flex-col flex-grow px-3">
					<h1 className="text-base">{name}</h1>
					<ChatStatus status={status} />
				</div>
			</div>
			<button className="p-2.5 ml-4" onClick={() => router.back()}>
				<img
					loading="lazy"
					src="/assets/svgs/more.svg"
					alt=""
					className="object-contain self-stretch my-auto w-5 aspect-square"
				/>
			</button>
		</div>
	);
};

export default ChatHeader;
