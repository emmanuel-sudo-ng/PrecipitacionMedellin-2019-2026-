import './footer.css'

export const Footer = () => {
    return(

    <footer className="app-footer">
        <p>
          Datos obtenidos de{' '}
          <a
            href="https://datos.siata.gov.co"
            target="_blank"
            rel="noopener noreferrer"
          >
            datos.siata.gov.co
          </a>
          .
        </p>
      </footer>
    )
}
