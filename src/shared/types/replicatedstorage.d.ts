interface ReplicatedStorage extends Instance {
	Assets: {
		Ufo: {
			GroundParticles: {
				White: ParticleEmitter;
				Black: ParticleEmitter;
			} & Attachment;
			Beam: {
				BeamEmitter: ParticleEmitter;
			} & Part;
		} & Model;
		CardModel: {
			Card: {
				Front: {
					ImageLabel: ImageLabel;
				} & SurfaceGui;
				Back: {
					ImageLabel: ImageLabel;
				} & SurfaceGui;
			} & Part;
		} & Model;
		Rocket: {
			Thrusters: {
				Attachment: {
					Smoke: ParticleEmitter;
					Fire: ParticleEmitter;
				} & Attachment;
			} & UnionOperation;
		} & Model;
		Items: {
			Taco: {
				Handle: MeshPart;
			} & Tool;
		} & Folder;
		Explosion: {
			ExplosionBall: UnionOperation;
		} & Model;
		"Black Hole": {
			Blob: UnionOperation;
		} & Model;

		PartSkins: {
			Base: Part;
		} & Folder;
		Bubble: UnionOperation;
		Piano: MeshPart;
		Loading: Model;
		TNT: Part;
	} & Folder;
}
