const Loading = ({ message = 'Loading...' }) => (
  <div className="loading-container">
    <div className="spinner"></div>
    <p className="text-center text-gray mt-4">{message}</p>
  </div>
);

export default Loading;