export default function ParticleHeading({ as: Heading, id, children }) {
  return (
    <Heading id={id} className="particle-heading" data-particle-heading="">
      {children.split(' ').map((word, index) => (
        <span key={index}>{index > 0 && ' '}<span className="particle-word">{word}</span></span>
      ))}
    </Heading>
  )
}
