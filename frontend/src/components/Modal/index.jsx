import "./index.css";

export const Modal = ({ children, isOpeModal }) => {
  return (
    <>
      {isOpeModal && (
        <>
         <div className="donate-modal-overlay">
          <div className="donate-modal bg-secondary-color">
            {children}
          </div>
        </div>
       </>
      )}
    </>
  );
}

export const ModalTitle = ({ children }) => {
  return (
    <div className="mb-[2rem]">
      <h2 className="text-[1.5rem] modal-title text-primary-color">{children}</h2>
      <hr className="border-t border-gray-500 my-4"/>
    </div>
  );
}
