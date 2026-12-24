export default function Footer({ onDrone }) {
  return (
    <footer>
      <p>Laem Tawan is a design concept. The hotel, its rates and its services are fictional, and it is not affiliated with any real hotel.</p>
      <p>
        Every picture here is drawn by code in the same three.js scene as the tour.{' '}
        {onDrone && <><button id="drone" type="button" onClick={onDrone}>Watch the tour with the drone in view</button> or </>}
        <a href="https://github.com/piyawat-saetan/react-web-hotel-booking">{onDrone ? 'read the source' : 'Read the source'}</a>.
      </p>
    </footer>
  );
}
