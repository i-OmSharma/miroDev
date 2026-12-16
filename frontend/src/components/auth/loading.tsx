
export const Loading = () => {
  return (
    <div className="h-full w-full flex flex-col justify-center items-center">
      <img
        src="/logo.svg"
        alt="Miro Clone Logo"
        width={120}
        height={120}
        className="animate-pulse"
      />
    </div>
  );
};
