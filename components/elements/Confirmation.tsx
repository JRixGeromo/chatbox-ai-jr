import Swal from 'sweetalert2'

const Confirmation = (type: any, mess: any) => {
  if (type === 'success') {
    const toast = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 5000,
    })
    toast.fire({
      icon: 'success',
      title: mess,
      padding: '10px 20px',
    })
  } else if (type === 'error') {
    Swal.fire({
      icon: 'error',
      title: 'Oops...',
      text: mess,
      // footer: '<a href="javascript:;">Why do I have this issue?</a>',
      padding: '2em',
      customClass: 'sweet-alerts',
    })
  }
}

export default Confirmation
