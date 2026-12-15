const asyncHandler = (requestHandler) => {
  return (req, res, next) => {
    Promise.resolve(requestHandler(req, res, next)).catch((error) =>
      next(error)
    );
  };
};

export { asyncHandler };

// const asyncHandler = () => { }
// const asyncHandler = (func) => {async ()=>{}}

//   process 1 for wrapper function of try catch
// const asyncHandler = (fn) => {
//     async (req, res, next) => {
//         try {
//            await fn (req,res,next)
//         }
//         catch {
//             res.status(err.code || 500).json({
//                 success: false,
//                 message:err.msg
//             })
//         }
//     }

// }
