import filmcamera from "@/assets/icons/filmcamera.svg";

function MediaStatusMessage({ statusType }) {
  return (
    <div
      className="flex flex-col h-[55vh] items-center justify-center
        text-[1.1rem]"
    >
      <img src={filmcamera} className="h-25 w-25" />
      <p>{`Your ${statusType} is empty.`}</p>
    </div>
  );
}

export default MediaStatusMessage;
