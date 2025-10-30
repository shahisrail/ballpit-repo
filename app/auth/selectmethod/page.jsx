"use client";
import { useRouter } from "next/navigation";
import Modal from "@/app/components/Modal";

function SelectMethod({ visible, setChoiceModalVisible }) {
  const router = useRouter();

  const handleCancel = () => {
    setChoiceModalVisible(false);
  }

  return (
    <Modal
      isOpen={visible}
      overlayClassName="animate-slideUp"
      noCloseButton={false}
      animationDuration="1s"
      onClose={handleCancel}
    >
      <div className="flex flex-col px-6 pt-8 max-w-[600px]">
        <div className="flex flex-col mt-6 w-full">
          <h1 className="text-[32px]">Select Option to continue</h1>
          <p className="text-gray-600 text-[1.3rem]">
            {" "}
            Choose how you'd like to sign up! You can use your email address or
            your phone number.
          </p>
          <div className="space-y-4 mt-4">
            <button
              className="w-full flex items-center justify-between p-4 rounded-full border border-gray-200 hover:border-purple-500 group"
              onClick={() => router.push("/auth/signup/email")}
            >
              <div className="flex items-center gap-3">
                <img className="text-gray-400" src="/assets/svgs/mail.svg" />
                <span className="text-lg mt-1">Continue with Email</span>
              </div>
              <img className="text-gray-400" src="/assets/svgs/next.svg" />
            </button>

            <button
              className="w-full flex items-center justify-between p-4 rounded-full border border-gray-200 hover:border-purple-500 group"
              onClick={() => router.push("/auth/signup/phone")}
            >
              <div className="flex items-center gap-3">
                <img className="text-gray-400" src="/assets/svgs/phone.svg" />
                <span className="text-lg mt-1">Continue with Phone Number</span>
              </div>
              <img className="text-gray-400" src="/assets/svgs/next.svg" />
            </button>
          </div>
          <p className="text-gray-500 text-sm mt-4">
            By continuing, you accept our{" "}
            <a href="/terms" className="text-black font-semibold">
              Terms & Conditions
            </a>{" "}
            and our{" "}
            <a href="/policy" className="text-black font-semibold">
              Privacy Policy
            </a>
            .
          </p>
        </div>
      </div>
    </Modal>
  );
}

export default SelectMethod;
